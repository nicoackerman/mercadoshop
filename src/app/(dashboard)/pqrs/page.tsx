import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export const metadata: Metadata = { title: "PQRS" };

export default function PqrsPage() {
  return (
    <ModulePlaceholder
      title="PQRS"
      description="Peticiones, quejas, reclamos y sugerencias."
      task={5}
      bullets={[
        "Bandeja unificada (creadas por usuarios, tiendas, admins).",
        "Hilo de mensajes con adjuntos y notas internas.",
        "Cambio de estado (Activo → Resuelto / Pendiente).",
        "Asignación a un actor interno responsable.",
      ]}
    />
  );
}
