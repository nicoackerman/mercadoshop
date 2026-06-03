import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Store, Users, ShoppingBag, AlertCircle } from "lucide-react";

export const metadata: Metadata = { title: "Dashboard" };

const KPIS = [
  { label: "Tiendas activas", value: "—", hint: "Total en TTiendas", icon: Store },
  { label: "Usuarios admin", value: "—", hint: "TUsuarioAdmin + roles", icon: Users },
  { label: "Pedidos hoy", value: "—", hint: "TPedido (próximamente)", icon: ShoppingBag },
  { label: "PQRS pendientes", value: "—", hint: "TPQRS (próximamente)", icon: AlertCircle },
] as const;

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Resumen general del marketplace.
          </p>
        </div>
        <Badge variant="muted">MVP · Tarea 2</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KPIS.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {k.label}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">{k.value}</div>
                <p className="mt-1 text-2xs text-muted-foreground">{k.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Próximas tareas</CardTitle>
          <CardDescription>Roadmap del MVP</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="ml-4 list-decimal space-y-1 text-sm">
            <li>
              <strong>Tarea 1</strong> — Infraestructura y Base de Datos ✓
            </li>
            <li>
              <strong>Tarea 2</strong> — Configuración Next.js y MVC ✓ (en
              curso)
            </li>
            <li>
              <strong>Tarea 3</strong> — Autenticación (Login/Logout)
            </li>
            <li>
              <strong>Tarea 4</strong> — Módulo de Roles y Permisos
            </li>
            <li>
              <strong>Tarea 5</strong> — Administración de Tiendas y Membresías
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
