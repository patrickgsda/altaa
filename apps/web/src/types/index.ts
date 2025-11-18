export interface User {
  id: string;
  email: string;
  name?: string;
  activeCompanyId?: string | null;
}

export interface Company {
  id: string;
  name: string;
  logoUrl?: string | null;
  role?: "OWNER" | "ADMIN" | "MEMBER";
}

export interface Member {
  id: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  user: {
    id: string;
    email: string;
    name?: string;
  };
  joinedAt: string;
}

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
