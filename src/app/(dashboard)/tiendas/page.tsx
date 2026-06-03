import type { Metadata } from "next";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight, Store, CheckCircle2, PauseCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  findTiendas,
  countTiendasByEstado,
  ESTADOS_TIENDA,
  type EstadoTienda,
} from "@/lib/db/models/TTienda";
import { requirePermission } from "@/lib/auth/guards";
import { P } from "@/lib/auth/permissions";
import { getSessionAdmin } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils";
import { EstadoToggle } from "./estado-toggle";

export const metadata: Metadata = { title: "Tiendas" };

const PAGE_SIZE = 25;

type SearchParams = {
  q?: string;
  estado?: string;
  page?: string;
};

export default async function TiendasPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requirePermission(P.TIENDAS.READ);

  const sp = await searchParams;
  const estado = isEstado(sp.estado) ? sp.estado : undefined;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const [list, counts, session] = await Promise.all([
    findTiendas({ q: sp.q, estado, page, pageSize: PAGE_SIZE }),
    countTiendasByEstado(),
    getSessionAdmin(),
  ]);

  const canUpdate = session?.permissions.has(P.TIENDAS.UPDATE) ?? false;
  const canApprove = session?.permissions.has(P.TIENDAS.APPROVE) ?? false;

  const totalTiendas = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tiendas</h1>
          <p className="text-sm text-muted-foreground">
            Gestión global de comercios y suscripciones.
          </p>
        </div>
        <Badge variant="muted">Tarea 5</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Activas" value={counts.Activa} icon={CheckCircle2} variant="success" />
        <StatCard label="Pendientes" value={counts.Pendiente} icon={Clock} variant="warning" />
        <StatCard label="Suspendidas" value={counts.Suspendida} icon={PauseCircle} variant="muted" />
        <StatCard label="Inactivas" value={counts.Inactiva} icon={XCircle} variant="muted" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtros</CardTitle>
          <CardDescription>
            {totalTiendas} tienda{totalTiendas === 1 ? "" : "s"} en total · mostrando {list.rows.length} de {list.total}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form method="GET" className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="q" className="text-xs font-medium">
                Buscar
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="q"
                  name="q"
                  type="search"
                  placeholder="Nombre comercial, razón social o correo…"
                  className="pl-8"
                  defaultValue={sp.q ?? ""}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="estado" className="text-xs font-medium">
                Estado
              </label>
              <select
                id="estado"
                name="estado"
                defaultValue={estado ?? ""}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">Todos</option>
                {ESTADOS_TIENDA.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" className="flex-1">
                Aplicar
              </Button>
              <Button asChild variant="ghost" type="button">
                <Link href="/tiendas">Limpiar</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Listado</CardTitle>
        </CardHeader>
        <CardContent>
          {list.rows.length === 0 ? (
            <div className="rounded-md border border-dashed py-10 text-center text-sm text-muted-foreground">
              No hay tiendas que coincidan con los filtros.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="h-9 px-3 font-medium">ID</th>
                    <th className="h-9 px-3 font-medium">Comercio</th>
                    <th className="h-9 px-3 font-medium">Contacto</th>
                    <th className="h-9 px-3 font-medium">Plan</th>
                    <th className="h-9 px-3 font-medium">Vence</th>
                    <th className="h-9 px-3 font-medium">Estado</th>
                    <th className="h-9 px-3 text-right font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {list.rows.map((t) => (
                    <tr
                      key={t.nTiendaID}
                      className="border-b transition-colors hover:bg-muted/40"
                    >
                      <td className="h-9 px-3 font-mono text-2xs text-muted-foreground">
                        #{t.nTiendaID}
                      </td>
                      <td className="h-9 px-3">
                        <Link
                          href={`/tiendas/${t.nTiendaID}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {t.cNombreComercial}
                        </Link>
                        {t.cRazonSocial && (
                          <div className="text-2xs text-muted-foreground">
                            {t.cRazonSocial}
                          </div>
                        )}
                      </td>
                      <td className="h-9 px-3 text-xs">
                        <div>{t.cCorreoAtencion ?? "—"}</div>
                        <div className="text-2xs text-muted-foreground">
                          {t.cTelefonoAtencion ?? ""}
                        </div>
                      </td>
                      <td className="h-9 px-3 font-mono text-2xs">
                        {t.nPlanFK ?? "—"}
                      </td>
                      <td className="h-9 px-3 text-2xs">
                        {formatDate(t.dFechaVencimientoSuscripcion)}
                      </td>
                      <td className="h-9 px-3">
                        <EstadoBadge estado={t.eEstadoTienda} />
                      </td>
                      <td className="h-9 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {canApprove && t.eEstadoTienda === "Pendiente" ? (
                            <ApproveQuickForm id={t.nTiendaID} />
                          ) : canUpdate ? (
                            <EstadoToggle
                              id={t.nTiendaID}
                              estadoActual={t.eEstadoTienda}
                            />
                          ) : null}
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/tiendas/${t.nTiendaID}`}>Ver</Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            baseQuery={{ q: sp.q, estado: sp.estado }}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function isEstado(v: string | undefined): v is EstadoTienda {
  return Boolean(v && ESTADOS_TIENDA.includes(v as EstadoTienda));
}

function Pagination({
  page,
  totalPages,
  baseQuery,
}: {
  page: number;
  totalPages: number;
  baseQuery: { q?: string; estado?: string };
}) {
  if (totalPages <= 1) return null;
  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (baseQuery.q) params.set("q", baseQuery.q);
    if (baseQuery.estado) params.set("estado", baseQuery.estado);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/tiendas?${qs}` : "/tiendas";
  };

  return (
    <div className="mt-4 flex items-center justify-between border-t pt-3">
      <p className="text-2xs text-muted-foreground">
        Página {page} de {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <Button asChild variant="ghost" size="sm" disabled={page <= 1}>
          <Link href={buildHref(Math.max(1, page - 1))}>
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </Link>
        </Button>
        <Button asChild variant="ghost" size="sm" disabled={page >= totalPages}>
          <Link href={buildHref(Math.min(totalPages, page + 1))}>
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  variant,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  variant: "success" | "warning" | "muted";
}) {
  const colorClass =
    variant === "success"
      ? "text-emerald-600 dark:text-emerald-400"
      : variant === "warning"
        ? "text-amber-600 dark:text-amber-400"
        : "text-muted-foreground";
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className={`h-4 w-4 ${colorClass}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
      </CardContent>
    </Card>
  );
}

function EstadoBadge({ estado }: { estado: EstadoTienda }) {
  const variant =
    estado === "Activa"
      ? "success"
      : estado === "Pendiente"
        ? "warning"
        : estado === "Suspendida"
          ? "destructive"
          : "muted";
  return <Badge variant={variant}>{estado}</Badge>;
}

function ApproveQuickForm({ id }: { id: number }) {
  async function quickApprove() {
    "use server";
    const { requirePermission } = await import("@/lib/auth/guards");
    const { P } = await import("@/lib/auth/permissions");
    const { updateTiendaEstado, updateTiendaMembresia } = await import(
      "@/lib/db/models/TTienda"
    );
    const { revalidatePath } = await import("next/cache");
    await requirePermission(P.TIENDAS.APPROVE);
    await updateTiendaEstado(id, "Activa");
    await updateTiendaMembresia(id, {
      nPlanFK: 1,
      dFechaVencimientoSuscripcion: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
    revalidatePath("/tiendas");
    revalidatePath(`/tiendas/${id}`);
  }

  return (
    <form action={quickApprove}>
      <Button type="submit" size="sm" variant="default">
        Aprobar
      </Button>
    </form>
  );
}
