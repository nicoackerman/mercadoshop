import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/db/query";
import { env } from "@/lib/env";
import type { RoleName } from "./permissions";

/**
 * Sesión de admin basada en cookie firmada con HMAC-SHA256.
 * - Formato del valor: `<userId>.<base64url-sig>`
 * - Cero dependencias externas (sólo `node:crypto`).
 * - El middleware valida la firma (edge-safe).
 * - Los Server Components consultan la DB para hidratar roles/permisos.
 *
 * ⚠️  La cookie SOLO contiene el userId. Todo lo demás vive en la DB.
 */

const COOKIE_NAME = "mshop_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 días

export type AdminBasic = {
  nIdUsuario: number;
  cNombre: string;
  cApellido: string;
  cCorreo: string;
  eEstado: "Activo" | "Inactivo" | "Bloqueado";
};

export type AdminSession = AdminBasic & {
  roles: RoleName[];
  permissions: Set<string>;
};

function sign(value: string): string {
  return createHmac("sha256", env.NEXTAUTH_SECRET)
    .update(value)
    .digest("base64url");
}

function verifySignature(value: string, signature: string): boolean {
  const expected = sign(value);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function buildSessionCookieValue(userId: number): string {
  const id = String(userId);
  return `${id}.${sign(id)}`;
}

export function parseSessionCookieValue(
  raw: string | undefined
): { userId: number } | null {
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return null;
  const idStr = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  if (!verifySignature(idStr, sig)) return null;
  const id = Number(idStr);
  if (!Number.isInteger(id) || id <= 0) return null;
  return { userId: id };
}

export async function setSessionCookie(userId: number): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, buildSessionCookieValue(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function readSessionUserId(): Promise<number | null> {
  const store = await cookies();
  const cookie = store.get(COOKIE_NAME);
  const parsed = parseSessionCookieValue(cookie?.value);
  return parsed?.userId ?? null;
}

/**
 * Hidrata la sesión desde la DB: usuario + roles + permisos.
 * Devuelve `null` si el usuario no existe, está inactivo/bloqueado,
 * o si la cookie es inválida.
 */
export async function getSessionAdmin(): Promise<AdminSession | null> {
  const userId = await readSessionUserId();
  if (userId === null) return null;

  const rows = await query<Array<{
    nIdUsuario: number;
    cNombre: string;
    cApellido: string;
    cCorreo: string;
    cPassword: string;
    eEstado: "Activo" | "Inactivo" | "Bloqueado";
  }>>(
    `SELECT nIdUsuario, cNombre, cApellido, cCorreo, cPassword, eEstado
       FROM TUsuarioAdmin
      WHERE nIdUsuario = ?`,
    [userId]
  );
  const user = rows[0];

  // cPassword NO se expone fuera de este módulo.


  if (!user) return null;
  if (user.eEstado !== "Activo") return null;

  const roles = await query<Array<{ cNombre: string }>>(
    `SELECT r.cNombre
       FROM TRoles r
       JOIN TUsuarioAdminRol ar ON ar.nRolFK = r.nRolID
      WHERE ar.nUsuarioAdminFK = ? AND ar.bEstado = TRUE`,
    [userId]
  );

  const perms = await query<Array<{ cCodigo: string }>>(
    `SELECT DISTINCT p.cCodigo
       FROM TPermiso p
       JOIN TRolPermiso rp ON rp.nPermisoFK = p.nPermisoID
       JOIN TUsuarioAdminRol ar ON ar.nRolFK = rp.nRolFK
      WHERE ar.nUsuarioAdminFK = ?
        AND ar.bEstado = TRUE
        AND rp.bEstado = TRUE`,
    [userId]
  );

  return {
    nIdUsuario: user.nIdUsuario,
    cNombre: user.cNombre,
    cApellido: user.cApellido,
    cCorreo: user.cCorreo,
    eEstado: user.eEstado,
    roles: roles.map((r) => r.cNombre as RoleName),
    permissions: new Set(perms.map((p) => p.cCodigo)),
  };
}

/** Sólo para diagnóstico (no usar en producción). */
export const SESSION_COOKIE_NAME = COOKIE_NAME;
