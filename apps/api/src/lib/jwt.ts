import jwt from "jsonwebtoken";
import { JwtPayload } from "../types";

const JWT_SECRET: string = process.env.JWT_SECRET || "fallback-secret-change-me";

export function signJwt(payload: JwtPayload): string {
  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";
  // @ts-ignore - Type mismatch with @types/jsonwebtoken version
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function verifyJwt(token: string): JwtPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch {
    return null;
  }
}
