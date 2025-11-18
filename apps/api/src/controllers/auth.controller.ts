import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { AuthService } from "../services/auth.service";
import { setAuthCookie, clearAuthCookie } from "../lib/cookie";

const authService = new AuthService();

export class AuthController {
  /**
   * POST /auth/signup
   */
  async signup(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { email, password, name, inviteToken } = req.body;

      const { user, token } = await authService.signup(
        email,
        password,
        name,
        inviteToken
      );

      setAuthCookie(res, token);

      return res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            activeCompanyId: user.activeCompanyId,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/login
   */
  async login(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;

      const { user, token } = await authService.login(email, password);

      setAuthCookie(res, token);

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            activeCompanyId: user.activeCompanyId,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/logout
   */
  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      clearAuthCookie(res);

      return res.json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /auth/me
   */
  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      return res.json({
        success: true,
        data: {
          user: {
            id: req.user!.id,
            email: req.user!.email,
            name: req.user!.name,
            activeCompanyId: req.user!.activeCompanyId,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/accept-invite
   */
  async acceptInvite(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { token, password, name } = req.body;

      const { user, token: authToken } = await authService.signup(
        "", // Email será pego do convite
        password || "",
        name,
        token
      );

      setAuthCookie(res, authToken);

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            activeCompanyId: user.activeCompanyId,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
