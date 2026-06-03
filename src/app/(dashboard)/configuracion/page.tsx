import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export const metadata: Metadata = { title: "Configuración" };

export default function ConfiguracionPage() {
  return (
    <ModulePlaceholder
      title="Configuración"
      description="Parámetros generales del panel."
      task={4}
      bullets={[
        "Variables de entorno (sólo lectura, vía /api/admin/env).",
        "Configuración de marca (logo, color primario, nombre comercial).",
        "Catálogos: estados de pedido, categorías raíz, métodos de pago.",
      ]}
    />
  );
}
