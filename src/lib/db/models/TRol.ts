import { query, transaction } from "@/lib/db/query";
import type { ResultSetHeader } from "mysql2";

/**
 * Modelo de TRoles.
 * NO se modifica la estructura de la tabla (inmutable).
 */

export type Rol = {
  nRolID: number;
  cNombre: string;
  cDescripcion: string | null;
};

export type RolConConteos = Rol & {
  nUsuarios: number;
  nPermisos: number;
};

const SELECT_ROL = `SELECT nRolID, cNombre, cDescripcion FROM TRoles`;

export async function findAllRoles(): Promise<RolConConteos[]> {
  return query<RolConConteos[]>(
    `${SELECT_ROL}
     ORDER BY nRolID ASC`
  ).then(async (roles) => {
    if (roles.length === 0) return roles;
    const ids = roles.map((r) => r.nRolID);

    // Conteos en dos queries (más legible que dos LEFT JOINs anidados con COUNT DISTINCT).
    const users = await query<Array<{ nRolFK: number; n: number }>>(
      `SELECT nRolFK, COUNT(*) AS n
         FROM TUsuarioAdminRol
        WHERE nRolFK IN (?) AND bEstado = TRUE
        GROUP BY nRolFK`,
      [ids]
    );
    const perms = await query<Array<{ nRolFK: number; n: number }>>(
      `SELECT nRolFK, COUNT(*) AS n
         FROM TRolPermiso
        WHERE nRolFK IN (?) AND bEstado = TRUE
        GROUP BY nRolFK`,
      [ids]
    );

    const uMap = new Map(users.map((u) => [u.nRolFK, u.n]));
    const pMap = new Map(perms.map((p) => [p.nRolFK, p.n]));

    return roles.map((r) => ({
      ...r,
      nUsuarios: uMap.get(r.nRolID) ?? 0,
      nPermisos: pMap.get(r.nRolID) ?? 0,
    }));
  });
}

export async function findRolById(id: number): Promise<Rol | null> {
  const rows = await query<Rol[]>(`${SELECT_ROL} WHERE nRolID = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function findRolUsuariosCount(id: number): Promise<number> {
  const rows = await query<Array<{ n: number }>>(
    `SELECT COUNT(*) AS n FROM TUsuarioAdminRol WHERE nRolFK = ? AND bEstado = TRUE`,
    [id]
  );
  return rows[0]?.n ?? 0;
}

export async function createRol(payload: {
  cNombre: string;
  cDescripcion: string;
}): Promise<number> {
  const res = await query<ResultSetHeader>(
    `INSERT INTO TRoles (cNombre, cDescripcion) VALUES (?, ?)`,
    [payload.cNombre, payload.cDescripcion]
  );
  return res.insertId;
}

export async function updateRol(
  id: number,
  payload: { cNombre: string; cDescripcion: string }
): Promise<void> {
  await query(
    `UPDATE TRoles SET cNombre = ?, cDescripcion = ? WHERE nRolID = ?`,
    [payload.cNombre, payload.cDescripcion, id]
  );
}

/**
 * Borrado duro. Se rechaza si hay usuarios o permisos asignados.
 */
export async function deleteRol(id: number): Promise<void> {
  await transaction(async (conn) => {
    const [u] = await conn.query<Array<{ n: number }>>(
      `SELECT COUNT(*) AS n FROM TUsuarioAdminRol WHERE nRolFK = ?`,
      [id]
    );
    if ((u as Array<{ n: number }>)[0]!.n > 0) {
      throw new Error("No se puede eliminar: el rol tiene usuarios asignados.");
    }
    const [p] = await conn.query<Array<{ n: number }>>(
      `SELECT COUNT(*) AS n FROM TRolPermiso WHERE nRolFK = ?`,
      [id]
    );
    if ((p as Array<{ n: number }>)[0]!.n > 0) {
      throw new Error(
        "No se puede eliminar: el rol tiene permisos asignados."
      );
    }
    await conn.query(`DELETE FROM TRoles WHERE nRolID = ?`, [id]);
  });
}
