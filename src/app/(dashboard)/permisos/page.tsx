import type { Metadata } from "next";
import { ShieldCheck, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  findAllPermisos,
  findAllModulos,
  findAllAcciones,
  countRolesByPermiso,
} from "@/lib/db/models/TPermiso";
import { requirePermission } from "@/lib/auth/guards";
import { P } from "@/lib/auth/permissions";

export const metadata: Metadata = { title: "Permisos" };

export default async function PermisosPage() {
  await requirePermission(P.PERMISOS.READ);
  const [permisos, modulos, acciones, roleCounts] = await Promise.all([
    findAllPermisos(),
    findAllModulos(),
    findAllAcciones(),
    countRolesByPermiso(),
  ]);

  // Cobertura por módulo
  const coberturaPorModulo = modulos.map((m) => {
    const ps = permisos.filter((p) => p.nModuloFK === m.nModuloID);
    const totalAsignaciones = ps.reduce(
      (acc, p) => acc + (roleCounts.get(p.cCodigo) ?? 0),
      0
    );
    return { modulo: m, total: ps.length, asignaciones: totalAsignaciones };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Permisos</h1>
          <p className="text-sm text-muted-foreground">
            Catálogo RBAC y cobertura por rol (vista de sólo lectura).
          </p>
        </div>
        <Badge variant="muted">Tarea 4</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Módulos" value={modulos.length} icon={BookOpen} />
        <Stat label="Acciones" value={acciones.length} icon={ShieldCheck} />
        <Stat
          label="Permisos derivados"
          value={modulos.length * acciones.length}
          icon={ShieldCheck}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cobertura por módulo</CardTitle>
          <CardDescription>
            Suma de asignaciones rol↔permiso dentro de cada módulo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {coberturaPorModulo.map((c) => {
              const pct = c.total === 0 ? 0 : (c.asignaciones / c.total) * 100;
              return (
                <div key={c.modulo.nModuloID} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{c.modulo.cNombre}</span>
                    <span className="font-mono text-2xs text-muted-foreground">
                      {c.asignaciones}/{c.total}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Catálogo completo</CardTitle>
          <CardDescription>
            {permisos.length} permisos derivados de {modulos.length} módulos ×{" "}
            {acciones.length} acciones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="h-9 px-3 font-medium">Código</th>
                  <th className="h-9 px-3 font-medium">Módulo</th>
                  <th className="h-9 px-3 font-medium">Acción</th>
                  <th className="h-9 px-3 text-right font-medium">
                    Roles con este permiso
                  </th>
                </tr>
              </thead>
              <tbody>
                {permisos.map((p) => (
                  <tr
                    key={p.nPermisoID}
                    className="border-b transition-colors hover:bg-muted/40"
                  >
                    <td className="h-9 px-3 font-mono text-xs">
                      {p.cCodigo}
                    </td>
                    <td className="h-9 px-3 text-muted-foreground">
                      {p.cModuloNombre}
                    </td>
                    <td className="h-9 px-3">{p.cAccionNombre}</td>
                    <td className="h-9 px-3 text-right tabular-nums">
                      {roleCounts.get(p.cCodigo) ?? 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
      </CardContent>
    </Card>
  );
}
