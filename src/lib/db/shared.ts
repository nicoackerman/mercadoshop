/**
 * Tipos y constantes compartidos entre Server y Client Components.
 * NO marcar como `server-only`: ambos lados pueden importar de aquí.
 */

export type EstadoTienda =
  | "Activa"
  | "Inactiva"
  | "Suspendida"
  | "Pendiente";

export const ESTADOS_TIENDA: ReadonlyArray<EstadoTienda> = [
  "Activa",
  "Inactiva",
  "Suspendida",
  "Pendiente",
];

export type Rol = {
  nRolID: number;
  cNombre: string;
  cDescripcion: string | null;
};
