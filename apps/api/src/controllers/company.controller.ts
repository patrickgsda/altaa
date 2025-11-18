import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { CompanyService } from "../services/company.service";
import { signJwt } from "../lib/jwt";
import { setAuthCookie } from "../lib/cookie";

const companyService = new CompanyService();

export class CompanyController {
  /**
   * POST /company
   */
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, logoUrl } = req.body;

      const company = await companyService.createCompany(
        req.user!.id,
        name,
        logoUrl
      );

      return res.status(201).json({
        success: true,
        data: { company },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /companies?page=1&limit=10
   */
  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit } = req.query as any;

      const result = await companyService.listCompanies(
        req.user!.id,
        Number(page) || 1,
        Number(limit) || 10
      );

      return res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /company/:id/select
   */
  async select(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const company = await companyService.selectCompany(req.user!.id, id);

      // Gerar novo token com nova empresa ativa
      const token = signJwt({
        userId: req.user!.id,
        activeCompanyId: id,
      });

      setAuthCookie(res, token);

      return res.json({
        success: true,
        data: { company },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /company/:id/invite
   */
  async invite(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { email } = req.body;

      const invite = await companyService.inviteUser(id, email, req.user!.id);

      const inviteUrl = `${process.env.INVITE_BASE_URL}/accept-invite?token=${invite.token}`;

      return res.status(201).json({
        success: true,
        data: {
          invite,
          inviteUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /company/:id/members
   */
  async listMembers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const members = await companyService.listMembers(id);

      return res.json({
        success: true,
        data: { members },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /company/:id/members/:memberId
   */
  async removeMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id, memberId } = req.params;

      await companyService.removeMember(
        id,
        memberId,
        req.user!.id,
        req.membership!.role
      );

      return res.json({
        success: true,
        message: "Member removed successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /company/:id
   */
  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const company = await companyService.getCompanyById(id);

      return res.json({
        success: true,
        data: { company },
      });
    } catch (error) {
      next(error);
    }
  }
}
