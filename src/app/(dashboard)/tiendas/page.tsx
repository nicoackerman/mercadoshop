import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export const metadata: Metadata = { title: "Tiendas" };

export default function TiendasPage() {
  return (
    <ModulePlaceholder
      title="Tiendas"
      description="Gestión global de comercios y membresías."
      task={5}
      bullets={[
        "Tabla densa con paginación server-side (10/25/50/100).",
        "Filtros: estado (Activa/Inactiva/Suspendida/Pendiente), plan, fecha de vencimiento.",
        "Acciones: ver detalle, suspender, reactivar, cambiar plan.",
        "Exportación CSV/Excel (gated por TIENDAS.EXPORT).",
      ]}
    />
  );
}
