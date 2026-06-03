import { query, transaction } from "@/lib/db/query";

/**
 * Modelo de TPermiso + TRolPermiso.
 * Encapsula toda la lectura del catálogo RBAC y la asignación
 * de permisos a un rol.
 */

export type Accion = {
  nAccionID: number;
  cCodigo: string;
  cNombre: string;
  cDescripcion: string | null;
};

export type Modulo = {
  nModuloID: number;
  cCodigo: string;
  cNombre: string;
  cDescripcion: string | null;
  cIcono: string | null;
  nModuloPadreFK: number | null;
  bEstado: number; // 0 | 1
};

export type Permiso = {
  nPermisoID: number;
  nModuloFK: number;
  nAccionFK: number;
  cCodigo: string;
  cDescripcion: string | null;
  cModuloCodigo: string;
  cModuloNombre: string;
  cAccionCodigo: string;
  cAccionNombre: string;
};

export async function findAllModulos(): Promise<Modulo[]> {
  return query<Modulo[]>(
    `SELECT nModuloID, cCodigo, cNombre, cDescripcion, cIcono, nModuloPadreFK, bEstado
       FROM TModulo
      WHERE bEstado = TRUE
      ORDER BY nModuloID ASC`
  );
}

export async function findAllAcciones(): Promise<Accion[]> {
  return query<Accion[]>(
    `SELECT nAccionID, cCodigo, cNombre, cDescripcion
       FROM TAccion
      ORDER BY nAccionID ASC`
  );
}

export async function findAllPermisos(): Promise<Permiso[]> {
  return query<Permiso[]>(
    `SELECT p.nPermisoID, p.nModuloFK, p.nAccionFK, p.cCodigo, p.cDescripcion,
            m.cCodigo AS cModuloCodigo, m.cNombre AS cModuloNombre,
            a.cCodigo AS cAccionCodigo, a.cNombre AS cAccionNombre
       FROM TPermiso p
       JOIN TModulo m ON m.nModuloID = p.nModuloFK
       JOIN TAccion a ON a.nAccionID = p.nAccionFK
      WHERE m.bEstado = TRUE
      ORDER BY m.nModuloID ASC, a.nAccionID ASC`
  );
}

/** Devuelve el set de nPermisoID asignados al rol. */
export async function findPermisoIdsByRol(rolId: number): Promise<Set<number>> {
  const rows = await query<Array<{ nPermisoFK: number }>>(
    `SELECT nPermisoFK FROM TRolPermiso WHERE nRolFK = ? AND bEstado = TRUE`,
    [rolId]
  );
  return new Set(rows.map((r) => r.nPermisoFK));
}

/** Cuenta roles que tienen un permiso asignado. */
export async function countRolesByPermiso(): Promise<Map<string, number>> {
  const rows = await query<Array<{ cCodigo: string; n: number }>>(
    `SELECT p.cCodigo, COUNT(DISTINCT rp.nRolFK) AS n
       FROM TPermiso p
       LEFT JOIN TRolPermiso rp
         ON rp.nPermisoFK = p.nPermisoID AND rp.bEstado = TRUE
      GROUP BY p.cCodigo`
  );
  return new Map(rows.map((r) => [r.cCodigo, r.n]));
}

/**
 * Reemplaza (idempotente) la lista de permisos de un rol:
 * 1) desactiva los que ya no están
 * 2) activa o inserta los nuevos
 */
export async function setPermisosForRol(
  rolId: number,
  permisoIds: ReadonlyArray<number>
): Promise<void> {
  const desired = new Set(permisoIds);
  await transaction(async (conn) => {
    const [current] = await conn.query<Array<{ nPermisoFK: number }>>(
      `SELECT nPermisoFK FROM TRolPermiso WHERE nRolFK = ?`,
      [rolId]
    );
    const currentIds = new Set(
      (current as Array<{ nPermisoFK: number }>).map((r) => r.nPermisoFK)
    );

    // 1) desactivar los que salen
    const toRemove = [...currentIds].filter((id) => !desired.has(id));
    if (toRemove.length > 0) {
      await conn.query(
        `UPDATE TRolPermiso SET bEstado = FALSE
          WHERE nRolFK = ? AND nPermisoFK IN (?)`,
        [rolId, toRemove]
      );
    }

    // 2) activar existentes que vuelven, o insertar nuevos
    for (const id of desired) {
      if (currentIds.has(id)) {
        await conn.query(
          `UPDATE TRolPermiso SET bEstado = TRUE
            WHERE nRolFK = ? AND nPermisoFK = ?`,
          [rolId, id]
        );
      } else {
        await conn.query(
          `INSERT INTO TRolPermiso (nRolFK, nPermisoFK, bEstado) VALUES (?, ?, TRUE)`,
          [rolId, id]
        );
      }
    }
  });
}
