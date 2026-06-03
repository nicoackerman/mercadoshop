import "server-only";
import { query } from "@/lib/db/query";
import type { RoleName } from "@/lib/auth/permissions";

/**
 * Modelo de TUsuarioAdmin.
 * Encapsula TODAS las consultas SQL a esa tabla.
 *
 * Los controladores (Server Actions / API Routes) NO deben escribir SQL directo;
 * deben llamar a estas funciones.
 */

export type AdminUserRow = {
  nIdUsuario: number;
  cNombre: string;
  cApellido: string;
  cCorreo: string;
  cPassword: string;
  eEstado: "Activo" | "Inactivo" | "Bloqueado";
  dCreacion: Date;
};

/** Busca un admin por correo (case-insensitive). Devuelve null si no existe. */
export async function findByCorreo(correo: string): Promise<AdminUserRow | null> {
  const rows = await query<AdminUserRow[]>(
    `SELECT * FROM TUsuarioAdmin WHERE LOWER(cCorreo) = LOWER(?) LIMIT 1`,
    [correo.trim()]
  );
  return rows[0] ?? null;
}

/** Busca un admin por id. */
export async function findById(id: number): Promise<AdminUserRow | null> {
  const rows = await query<AdminUserRow[]>(
    `SELECT * FROM TUsuarioAdmin WHERE nIdUsuario = ? LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

/** Devuelve los roles de un admin. */
export async function findRolesByUserId(id: number): Promise<RoleName[]> {
  const rows = await query<Array<{ cNombre: string }>>(
    `SELECT r.cNombre
       FROM TRoles r
       JOIN TUsuarioAdminRol ar ON ar.nRolFK = r.nRolID
      WHERE ar.nUsuarioAdminFK = ? AND ar.bEstado = TRUE`,
    [id]
  );
  return rows.map((r) => r.cNombre as RoleName);
}

/** Devuelve los códigos de permiso efectivos del admin (agregados por rol). */
export async function findPermissionsByUserId(id: number): Promise<string[]> {
  const rows = await query<Array<{ cCodigo: string }>>(
    `SELECT DISTINCT p.cCodigo
       FROM TPermiso p
       JOIN TRolPermiso rp ON rp.nPermisoFK = p.nPermisoID
       JOIN TUsuarioAdminRol ar ON ar.nRolFK = rp.nRolFK
      WHERE ar.nUsuarioAdminFK = ?
        AND ar.bEstado = TRUE
        AND rp.bEstado = TRUE`,
    [id]
  );
  return rows.map((r) => r.cCodigo);
}
