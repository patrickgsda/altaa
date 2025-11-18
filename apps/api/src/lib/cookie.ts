import { Response } from "express";
import { CookieOptions } from "express";

const COOKIE_NAME = process.env.COOKIE_NAME || "altaa_session";
const COOKIE_MAX_AGE = Number(process.env.COOKIE_MAX_AGE) || 86400000; // 24h
const IS_PRODUCTION = process.env.NODE_ENV === "production";

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: IS_PRODUCTION ? "strict" : "lax",
  maxAge: COOKIE_MAX_AGE,
  path: "/",
};

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, cookieOptions);
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

export function getCookieName(): string {
  return COOKIE_NAME;
}
