import type { Metadata } from "next";
import { Plus, Trash2 } from "lucide-react";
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
import { findAllRoles } from "@/lib/db/models/TRol";
import { requirePermission } from "@/lib/auth/guards";
import { P } from "@/lib/auth/permissions";
import { CreateRolForm } from "./create-form";
import { DeleteRolButton } from "./delete-button";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  await requirePermission(P.ROLES.READ);
  const roles = await findAllRoles();
  const canCreate = await canI(P.ROLES.CREATE);
  const canDelete = await canI(P.ROLES.DELETE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Roles</h1>
          <p className="text-sm text-muted-foreground">
            Gestiona los roles del sistema y los permisos que tienen asignados.
          </p>
        </div>
        <Badge variant="muted">Tarea 4</Badge>
      </div>

      {canCreate && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4" /> Nuevo rol
            </CardTitle>
            <CardDescription>
              Crea un rol. Podrás asignarle permisos en su detalle.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateRolForm />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Listado de roles</CardTitle>
          <CardDescription>
            {roles.length} rol{roles.length === 1 ? "" : "es"} registrados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RolesTable roles={roles} canDelete={canDelete} />
        </CardContent>
      </Card>
    </div>
  );
}

async function canI(perm: string): Promise<boolean> {
  const { getSessionAdmin } = await import("@/lib/auth/session");
  const session = await getSessionAdmin();
  return Boolean(session?.permissions.has(perm));
}

function RolesTable({
  roles,
  canDelete,
}: {
  roles: Awaited<ReturnType<typeof findAllRoles>>;
  canDelete: boolean;
}) {
  if (roles.length === 0) {
    return (
      <div className="rounded-md border border-dashed py-10 text-center text-sm text-muted-foreground">
        No hay roles. Crea el primero arriba.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
            <th className="h-9 px-3 font-medium">ID</th>
            <th className="h-9 px-3 font-medium">Nombre</th>
            <th className="h-9 px-3 font-medium">Descripción</th>
            <th className="h-9 px-3 text-right font-medium">Usuarios</th>
            <th className="h-9 px-3 text-right font-medium">Permisos</th>
            <th className="h-9 px-3 text-right font-medium">Acciones</th>
          </tr>
        </thead>
        <tbody className="[&_tr:last-child]:border-0">
          {roles.map((r) => (
            <tr
              key={r.nRolID}
              className="border-b transition-colors hover:bg-muted/40"
            >
              <td className="h-9 px-3 font-mono text-2xs text-muted-foreground">
                #{r.nRolID}
              </td>
              <td className="h-9 px-3 font-medium">
                <a
                  href={`/roles/${r.nRolID}`}
                  className="text-primary hover:underline"
                >
                  {r.cNombre}
                </a>
              </td>
              <td className="h-9 px-3 max-w-md truncate text-muted-foreground">
                {r.cDescripcion || "—"}
              </td>
              <td className="h-9 px-3 text-right tabular-nums">{r.nUsuarios}</td>
              <td className="h-9 px-3 text-right tabular-nums">{r.nPermisos}</td>
              <td className="h-9 px-3 text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button asChild variant="ghost" size="sm">
                    <a href={`/roles/${r.nRolID}`}>Permisos</a>
                  </Button>
                  {canDelete && (
                    <DeleteRolButton id={r.nRolID} name={r.cNombre} />
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
