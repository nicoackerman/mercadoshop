import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export const metadata: Metadata = { title: "Membresías" };

export default function MembresiasPage() {
  return (
    <ModulePlaceholder
      title="Membresías"
      description="Planes, suscripciones y vencimientos de las tiendas."
      task={5}
      bullets={[
        "Catálogo de planes (Free, Pro, Enterprise) — pendiente definir en spec.",
        "Calendario de vencimientos próximos (próximos 7/15/30 días).",
        "Renovación y notificación automática.",
      ]}
    />
  );
}
