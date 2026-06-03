import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export const metadata: Metadata = { title: "Usuarios" };

export default function UsuariosPage() {
  return (
    <ModulePlaceholder
      title="Usuarios"
      description="Clientes finales y administradores de la plataforma."
      task={3}
      bullets={[
        "Listado de TUsuarioAdmin con rol asignado y estado.",
        "Listado de TUsuarioCliente (consolidado en panel de visibilidad).",
        "Acciones: activar, bloquear, asignar rol, restablecer contraseña.",
      ]}
    />
  );
}
