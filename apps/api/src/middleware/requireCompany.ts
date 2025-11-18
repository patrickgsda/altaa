import { Response, NextFunction } from "express";
import { AuthRequest, AppError } from "../types";

/**
 * Middleware que garante que o usuário tenha uma empresa ativa
 */
export function requireCompany(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (!req.activeCompanyId) {
    throw new AppError(400, "No active company selected");
  }

  if (!req.membership) {
    throw new AppError(403, "You are not a member of the active company");
  }

  next();
}
