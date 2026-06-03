import { query } from "@/lib/db/query";

/**
 * Modelo de TTiendas.
 * NO se modifica la estructura de la tabla.
 */

export type EstadoTienda = "Activa" | "Inactiva" | "Suspendida" | "Pendiente";

export const ESTADOS_TIENDA: ReadonlyArray<EstadoTienda> = [
  "Activa",
  "Inactiva",
  "Suspendida",
  "Pendiente",
];

export type TiendaListItem = {
  nTiendaID: number;
  cNombreComercial: string;
  cRazonSocial: string | null;
  cCorreoAtencion: string | null;
  cTelefonoAtencion: string | null;
  eEstadoTienda: EstadoTienda;
  nPlanFK: number | null;
  dFechaVencimientoSuscripcion: Date | null;
};

export type TiendaListFilters = {
  q?: string;
  estado?: EstadoTienda;
  plan?: number;
  page?: number;
  pageSize?: number;
};

export type TiendaListResult = {
  rows: TiendaListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;

const SELECT_LISTA = `
  SELECT
    nTiendaID, cNombreComercial, cRazonSocial, cCorreoAtencion,
    cTelefonoAtencion, eEstadoTienda, nPlanFK, dFechaVencimientoSuscripcion
  FROM TTiendas
`;

export async function findTiendas(
  filters: TiendaListFilters = {}
): Promise<TiendaListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, filters.pageSize ?? DEFAULT_PAGE_SIZE)
  );
  const offset = (page - 1) * pageSize;

  const where: string[] = [];
  const params: Array<string | number> = [];

  if (filters.q && filters.q.trim().length > 0) {
    const like = `%${filters.q.trim()}%`;
    where.push(
      "(cNombreComercial LIKE ? OR cRazonSocial LIKE ? OR cCorreoAtencion LIKE ?)"
    );
    params.push(like, like, like);
  }
  if (filters.estado) {
    where.push("eEstadoTienda = ?");
    params.push(filters.estado);
  }
  if (typeof filters.plan === "number" && Number.isInteger(filters.plan)) {
    where.push("nPlanFK = ?");
    params.push(filters.plan);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  const [rows, totalRows] = await Promise.all([
    query<TiendaListItem[]>(
      `${SELECT_LISTA} ${whereSql} ORDER BY nTiendaID ASC LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    ),
    query<Array<{ n: number }>>(
      `SELECT COUNT(*) AS n FROM TTiendas ${whereSql}`,
      params
    ),
  ]);

  const total = totalRows[0]?.n ?? 0;
  return {
    rows,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function countTiendasByEstado(): Promise<
  Record<EstadoTienda, number>
> {
  const rows = await query<Array<{ eEstadoTienda: EstadoTienda; n: number }>>(
    `SELECT eEstadoTienda, COUNT(*) AS n FROM TTiendas GROUP BY eEstadoTienda`
  );
  const out: Record<EstadoTienda, number> = {
    Activa: 0,
    Inactiva: 0,
    Suspendida: 0,
    Pendiente: 0,
  };
  for (const r of rows) out[r.eEstadoTienda] = r.n;
  return out;
}

export type TiendaDetalle = TiendaListItem & {
  tDescripcion: string | null;
  cUrlLogo: string | null;
  cCodigoPostal: string | null;
  nDireccionFK: number | null;
};

export async function findTiendaById(id: number): Promise<TiendaDetalle | null> {
  const rows = await query<TiendaDetalle[]>(
    `SELECT
        nTiendaID, cNombreComercial, cRazonSocial, tDescripcion, cUrlLogo,
        cCorreoAtencion, cTelefonoAtencion, nDireccionFK, cCodigoPostal,
        eEstadoTienda, nPlanFK, dFechaVencimientoSuscripcion
     FROM TTiendas
     WHERE nTiendaID = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function updateTiendaEstado(
  id: number,
  estado: EstadoTienda
): Promise<void> {
  await query(`UPDATE TTiendas SET eEstadoTienda = ? WHERE nTiendaID = ?`, [
    estado,
    id,
  ]);
}

export async function updateTiendaMembresia(
  id: number,
  payload: { nPlanFK: number | null; dFechaVencimientoSuscripcion: Date | null }
): Promise<void> {
  await query(
    `UPDATE TTiendas SET nPlanFK = ?, dFechaVencimientoSuscripcion = ? WHERE nTiendaID = ?`,
    [payload.nPlanFK, payload.dFechaVencimientoSuscripcion, id]
  );
}
