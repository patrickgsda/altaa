import { Response, NextFunction } from "express";
import { AuthRequest, AppError } from "../types";
import { verifyJwt } from "../lib/jwt";
import { getCookieName } from "../lib/cookie";
import prisma from "../prisma";

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const cookieName = getCookieName();
    const token = req.cookies[cookieName];

    if (!token) {
      throw new AppError(401, "Authentication required");
    }

    const payload = verifyJwt(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new AppError(401, "User not found");
    }

    req.user = user;
    req.activeCompanyId = payload.activeCompanyId || user.activeCompanyId;

    // Se há empresa ativa, buscar membership
    if (req.activeCompanyId) {
      const membership = await prisma.membership.findUnique({
        where: {
          userId_companyId: {
            userId: user.id,
            companyId: req.activeCompanyId,
          },
        },
      });

      if (membership) {
        req.membership = {
          id: membership.id,
          role: membership.role,
          companyId: membership.companyId,
        };
      }
    }

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}
