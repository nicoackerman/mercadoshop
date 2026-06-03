import "server-only";
import bcrypt from "bcryptjs";

/**
 * Wrapper sobre bcryptjs.
 * - rounds = 10 (balance CPU/seguridad para MVP).
 * - NUNCA se loguea la contraseña ni el hash resultante.
 */
const ROUNDS = 10;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  if (!hash) return false;
  return bcrypt.compare(plain, hash);
}
