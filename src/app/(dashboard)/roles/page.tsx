import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export const metadata: Metadata = { title: "Roles" };

export default function RolesPage() {
  return (
    <ModulePlaceholder
      title="Roles"
      description="CRUD de roles del sistema y asignación de permisos."
      task={4}
      bullets={[
        "Listado de TRoles con conteo de usuarios y permisos.",
        "Crear / renombrar / desactivar roles.",
        "Asignar permisos granulares (vista matriz módulo × acción).",
        "Asistente: parte de ADMIN_ASISTENTE con permisos limitados.",
      ]}
    />
  );
}
