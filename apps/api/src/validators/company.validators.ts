import { z } from "zod";

export const createCompanySchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters"),
  logoUrl: z.string().url("Invalid URL").optional(),
});

export const inviteUserSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});
