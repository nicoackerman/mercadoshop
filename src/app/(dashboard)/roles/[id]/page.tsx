import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { findRolById } from "@/lib/db/models/TRol";
import {
  findAllPermisos,
  findPermisoIdsByRol,
  findAllModulos,
  findAllAcciones,
} from "@/lib/db/models/TPermiso";
import { requirePermission } from "@/lib/auth/guards";
import { P } from "@/lib/auth/permissions";
import { getSessionAdmin } from "@/lib/auth/session";
import { setPermisosRolAction } from "./actions";
import { UpdateRolForm } from "../update-form";

export const metadata: Metadata = { title: "Detalle de rol" };

type Params = { id: string };

export default async function RolDetallePage({
  params,
}: {
  params: Promise<Params>;
}) {
  await requirePermission(P.ROLES.READ);

  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [rol, permisos, modulos, acciones, assignedIds] = await Promise.all([
    findRolById(id),
    findAllPermisos(),
    findAllModulos(),
    findAllAcciones(),
    findPermisoIdsByRol(id),
  ]);
  if (!rol) notFound();

  const session = await getSessionAdmin();
  const canEditPerms = session?.permissions.has(P.PERMISOS.UPDATE) ?? false;
  const canEditRol = session?.permissions.has(P.ROLES.UPDATE) ?? false;

  // Agrupar permisos por módulo
  const groupedByModulo = new Map<
    number,
    { modulo: (typeof modulos)[number]; permisos: typeof permisos }
  >();
  for (const m of modulos) groupedByModulo.set(m.nModuloID, { modulo: m, permisos: [] });
  for (const p of permisos) {
    const g = groupedByModulo.get(p.nModuloFK);
    if (g) g.permisos.push(p);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/roles">
              <ChevronLeft className="h-4 w-4" />
              Roles
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {rol.cNombre}
            </h1>
            <p className="text-sm text-muted-foreground">
              {rol.cDescripcion || "Sin descripción"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="muted">#{rol.nRolID}</Badge>
          <Badge variant="muted">{assignedIds.size} permisos</Badge>
        </div>
      </div>

      {canEditRol && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Datos del rol</CardTitle>
            <CardDescription>
              Edita el nombre y la descripción.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UpdateRolForm id={rol.nRolID} initial={rol} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Permisos</CardTitle>
          <CardDescription>
            {acciones.length} acciones × {modulos.length} módulos ={" "}
            {permisos.length} permisos disponibles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={setPermisosRolAction} className="space-y-6">
            <input type="hidden" name="rolId" value={rol.nRolID} />

            {!canEditPerms && (
              <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                Tienes acceso de sólo lectura. Necesitas el permiso{" "}
                <code className="rounded bg-background px-1">PERMISOS.UPDATE</code>{" "}
                para modificar.
              </p>
            )}

            {Array.from(groupedByModulo.values()).map(({ modulo, permisos: ps }) => (
              <section key={modulo.nModuloID} className="space-y-2">
                <header className="flex items-center justify-between border-b pb-1">
                  <h3 className="text-sm font-semibold">
                    {modulo.cNombre}{" "}
                    <span className="text-2xs font-normal text-muted-foreground">
                      ({modulo.cCodigo})
                    </span>
                  </h3>
                  <span className="text-2xs text-muted-foreground">
                    {ps.filter((p) => assignedIds.has(p.nPermisoID)).length}/{ps.length}
                  </span>
                </header>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {ps.map((p) => (
                    <label
                      key={p.nPermisoID}
                      className="flex items-start gap-2 rounded-md border bg-card px-3 py-2 text-xs hover:bg-muted/40 has-[input:checked]:border-primary has-[input:checked]:bg-primary/5"
                    >
                      <input
                        type="checkbox"
                        name={`permiso_${p.nPermisoID}`}
                        defaultChecked={assignedIds.has(p.nPermisoID)}
                        disabled={!canEditPerms}
                        className="mt-0.5 h-3.5 w-3.5 rounded border-input text-primary focus:ring-primary"
                      />
                      <span className="flex flex-col">
                        <span className="font-medium">{p.cAccionNombre}</span>
                        <span className="font-mono text-2xs text-muted-foreground">
                          {p.cCodigo}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            ))}

            {canEditPerms && (
              <div className="flex items-center justify-end gap-2 border-t pt-4">
                <p className="mr-auto text-2xs text-muted-foreground">
                  Cambios: marca/desmarca los checks y guarda.
                </p>
                <SubmitButton />
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function SubmitButton() {
  // Importamos el client del form? No, podemos usar un <button> nativo con formaction.
  return (
    <Button type="submit">
      <Save className="h-4 w-4" />
      Guardar permisos
    </Button>
  );
}
