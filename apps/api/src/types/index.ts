import { Request } from "express";
import { User, Role } from "@prisma/client";

// ============================================
// REQUEST TYPES
// ============================================

export interface AuthRequest extends Request {
  user?: User;
  activeCompanyId?: string | null;
  membership?: {
    id: string;
    role: Role;
    companyId: string;
  };
}

// ============================================
// RESPONSE TYPES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================
// AUTH TYPES
// ============================================

export interface JwtPayload {
  userId: string;
  activeCompanyId?: string | null;
  iat?: number;
  exp?: number;
}

export interface SignupDto {
  email: string;
  password: string;
  name?: string;
  inviteToken?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

// ============================================
// COMPANY TYPES
// ============================================

export interface CreateCompanyDto {
  name: string;
  logoUrl?: string;
}

export interface InviteUserDto {
  email: string;
}

export interface AcceptInviteDto {
  token: string;
  password?: string;
  name?: string;
}

// ============================================
// ERROR TYPES
// ============================================

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
