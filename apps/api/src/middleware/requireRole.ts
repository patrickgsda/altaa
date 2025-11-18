import { Response, NextFunction } from "express";
import { AuthRequest, AppError } from "../types";
import { Role } from "@prisma/client";
import prisma from "../prisma";

const roleHierarchy: Record<Role, number> = {
  OWNER: 3,
  ADMIN: 2,
  MEMBER: 1,
};

export function requireRole(minRole: Role) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError(401, "Authentication required");
      }

      if (!req.activeCompanyId) {
        throw new AppError(400, "No active company selected");
      }

      const membership = await prisma.membership.findUnique({
        where: {
          userId_companyId: {
            userId: req.user.id,
            companyId: req.activeCompanyId,
          },
        },
      });

      if (!membership) {
        throw new AppError(403, "You are not a member of this company");
      }

      const userRoleLevel = roleHierarchy[membership.role];
      const requiredRoleLevel = roleHierarchy[minRole];

      if (userRoleLevel < requiredRoleLevel) {
        throw new AppError(
          403,
          `This action requires ${minRole} role or higher`
        );
      }

      req.membership = {
        id: membership.id,
        role: membership.role,
        companyId: membership.companyId,
      };

      next();
    } catch (error) {
      if (error instanceof AppError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  };
}
