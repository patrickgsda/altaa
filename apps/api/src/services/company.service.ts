import prisma from "../prisma";
import { AppError } from "../types";
import { generateInviteToken } from "../lib/crypto";

export class CompanyService {
  /**
   * Criar nova empresa
   */
  async createCompany(userId: string, name: string, logoUrl?: string) {
    const company = await prisma.company.create({
      data: { name, logoUrl },
    });

    // Criar membership como OWNER
    await prisma.membership.create({
      data: {
        userId,
        companyId: company.id,
        role: "OWNER",
      },
    });

    // Atualizar activeCompanyId do usuário
    await prisma.user.update({
      where: { id: userId },
      data: { activeCompanyId: company.id },
    });

    return company;
  }

  /**
   * Listar empresas do usuário (paginado)
   */
  async listCompanies(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [memberships, total] = await Promise.all([
      prisma.membership.findMany({
        where: { userId },
        include: {
          company: true,
        },
        skip,
        take: limit,
        orderBy: { joinedAt: "desc" },
      }),
      prisma.membership.count({
        where: { userId },
      }),
    ]);

    const data = memberships.map((m) => ({
      ...m.company,
      role: m.role,
    }));

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Selecionar empresa ativa
   */
  async selectCompany(userId: string, companyId: string) {
    const membership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId,
          companyId,
        },
      },
      include: { company: true },
    });

    if (!membership) {
      throw new AppError(403, "You are not a member of this company");
    }

    await prisma.user.update({
      where: { id: userId },
      data: { activeCompanyId: companyId },
    });

    return membership.company;
  }

  /**
   * Convidar usuário para empresa
   */
  async inviteUser(companyId: string, email: string, invitedById: string) {
    // Verificar se já existe convite pendente
    const existingInvite = await prisma.invite.findFirst({
      where: {
        email,
        companyId,
        acceptedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    if (existingInvite) {
      return existingInvite;
    }

    // Invalidar convites anteriores não aceitos
    await prisma.invite.updateMany({
      where: {
        email,
        companyId,
        acceptedAt: null,
      },
      data: {
        expiresAt: new Date(), // Expira imediatamente
      },
    });

    // Criar novo convite
    const token = generateInviteToken();
    const expirationDays = Number(process.env.INVITE_EXPIRATION_DAYS) || 7;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expirationDays);

    const invite = await prisma.invite.create({
      data: {
        token,
        email,
        companyId,
        invitedById,
        expiresAt,
      },
    });

    return invite;
  }

  /**
   * Listar membros da empresa
   */
  async listMembers(companyId: string) {
    const memberships = await prisma.membership.findMany({
      where: { companyId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: [{ role: "desc" }, { joinedAt: "asc" }],
    });

    return memberships;
  }

  /**
   * Remover membro com validações
   */
  async removeMember(
    companyId: string,
    memberId: string,
    requesterId: string,
    requesterRole: string
  ) {
    // Buscar membership a ser removido
    const targetMembership = await prisma.membership.findUnique({
      where: { id: memberId },
      include: { user: true },
    });

    if (!targetMembership || targetMembership.companyId !== companyId) {
      throw new AppError(404, "Member not found");
    }

    // Não pode remover a si mesmo
    if (targetMembership.userId === requesterId) {
      throw new AppError(400, "Cannot remove yourself");
    }

    // ADMIN não pode remover OWNER
    if (requesterRole === "ADMIN" && targetMembership.role === "OWNER") {
      throw new AppError(403, "ADMIN cannot remove OWNER");
    }

    // Verificar se é o último OWNER
    if (targetMembership.role === "OWNER") {
      const ownerCount = await prisma.membership.count({
        where: {
          companyId,
          role: "OWNER",
        },
      });

      if (ownerCount <= 1) {
        throw new AppError(400, "Cannot remove the last OWNER");
      }
    }

    // Remover membership
    await prisma.membership.delete({
      where: { id: memberId },
    });

    // Se era a empresa ativa do usuário, limpar ou selecionar outra
    const user = targetMembership.user;
    if (user.activeCompanyId === companyId) {
      const otherMembership = await prisma.membership.findFirst({
        where: { userId: user.id },
        orderBy: { joinedAt: "desc" },
      });

      await prisma.user.update({
        where: { id: user.id },
        data: {
          activeCompanyId: otherMembership?.companyId || null,
        },
      });
    }

    return { success: true };
  }

  /**
   * Obter empresa por ID
   */
  async getCompanyById(companyId: string) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        _count: {
          select: {
            memberships: true,
          },
        },
      },
    });

    if (!company) {
      throw new AppError(404, "Company not found");
    }

    return company;
  }
}
