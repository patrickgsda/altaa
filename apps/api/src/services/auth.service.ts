import bcrypt from "bcrypt";
import prisma from "../prisma";
import { AppError } from "../types";
import { signJwt } from "../lib/jwt";

const SALT_ROUNDS = 10;

export class AuthService {
  /**
   * Cria novo usuário
   */
  async signup(
    email: string,
    password: string,
    name?: string,
    inviteToken?: string
  ) {
    // Verificar se email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError(400, "Email already registered");
    }

    // Hash da senha
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Se tem convite, processar
    let invite = null;
    if (inviteToken) {
      invite = await prisma.invite.findUnique({
        where: { token: inviteToken },
        include: { company: true },
      });

      if (!invite) {
        throw new AppError(400, "Invalid invite token");
      }

      if (invite.acceptedAt) {
        throw new AppError(400, "Invite already accepted");
      }

      if (new Date() > invite.expiresAt) {
        throw new AppError(400, "Invite has expired");
      }

      if (invite.email !== email) {
        throw new AppError(400, "Email does not match invite");
      }
    }

    // Criar usuário
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        activeCompanyId: invite?.companyId || null,
      },
    });

    // Se tem convite, criar membership e marcar como aceito
    if (invite) {
      await prisma.membership.create({
        data: {
          userId: user.id,
          companyId: invite.companyId,
          role: "MEMBER",
        },
      });

      await prisma.invite.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      });
    }

    // Gerar token
    const token = signJwt({
      userId: user.id,
      activeCompanyId: user.activeCompanyId,
    });

    return { user, token };
  }

  /**
   * Login de usuário
   */
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError(401, "Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(401, "Invalid credentials");
    }

    const token = signJwt({
      userId: user.id,
      activeCompanyId: user.activeCompanyId,
    });

    return { user, token };
  }
}
