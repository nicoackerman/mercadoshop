import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export const metadata: Metadata = { title: "Permisos" };

export default function PermisosPage() {
  return (
    <ModulePlaceholder
      title="Permisos"
      description="Vista de solo-lectura del catálogo RBAC y cobertura por rol."
      task={4}
      bullets={[
        "Matriz módulo × acción derivada de TPermiso.",
        "Cobertura por rol: rol ↔ permisos asignados (heatmap).",
        "Auditoría: última modificación de cada rol.",
      ]}
    />
  );
}
