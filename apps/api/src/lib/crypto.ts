import crypto from "crypto";

/**
 * Gera token aleatório seguro para convites
 */
export function generateInviteToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Gera senha temporária
 */
export function generateTemporaryPassword(): string {
  return crypto.randomBytes(12).toString("base64").slice(0, 16);
}

/**
 * Hash simples para verificação (não usar para senhas)
 */
export function hash(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}
