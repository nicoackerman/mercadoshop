import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Mail, Phone, MapPin, Calendar, Hash, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  findTiendaById,
  ESTADOS_TIENDA,
  type EstadoTienda,
} from "@/lib/db/models/TTienda";
import { requirePermission } from "@/lib/auth/guards";
import { P } from "@/lib/auth/permissions";
import { getSessionAdmin } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils";
import { MembresiaForm } from "./membresia-form";
import { ApproveButton } from "./approve-button";

export const metadata: Metadata = { title: "Detalle de tienda" };

type Params = { id: string };

const estadoVariant: Record<
  EstadoTienda,
  "success" | "warning" | "destructive" | "muted"
> = {
  Activa: "success",
  Pendiente: "warning",
  Suspendida: "destructive",
  Inactiva: "muted",
};

export default async function TiendaDetallePage({
  params,
}: {
  params: Promise<Params>;
}) {
  await requirePermission(P.TIENDAS.READ);

  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [tienda, session] = await Promise.all([
    findTiendaById(id),
    getSessionAdmin(),
  ]);
  if (!tienda) notFound();

  const canUpdate = session?.permissions.has(P.TIENDAS.UPDATE) ?? false;
  const canApprove = session?.permissions.has(P.TIENDAS.APPROVE) ?? false;

  const fechaVenceStr = tienda.dFechaVencimientoSuscripcion
    ? tienda.dFechaVencimientoSuscripcion.toISOString().slice(0, 10)
    : "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/tiendas">
              <ChevronLeft className="h-4 w-4" />
              Tiendas
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {tienda.cNombreComercial}
            </h1>
            <p className="text-sm text-muted-foreground">
              {tienda.cRazonSocial || "Sin razón social"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="muted">#{tienda.nTiendaID}</Badge>
          <Badge variant={estadoVariant[tienda.eEstadoTienda]}>
            {tienda.eEstadoTienda}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Información</CardTitle>
            <CardDescription>
              Datos de contacto y operación de la tienda.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {tienda.tDescripcion && (
              <p className="text-muted-foreground">{tienda.tDescripcion}</p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                icon={Mail}
                label="Correo de atención"
                value={tienda.cCorreoAtencion ?? "—"}
              />
              <Field
                icon={Phone}
                label="Teléfono"
                value={tienda.cTelefonoAtencion ?? "—"}
              />
              <Field
                icon={MapPin}
                label="Código postal"
                value={tienda.cCodigoPostal ?? "—"}
              />
              <Field
                icon={Hash}
                label="ID dirección"
                value={
                  tienda.nDireccionFK !== null
                    ? String(tienda.nDireccionFK)
                    : "—"
                }
              />
            </div>
            {tienda.cUrlLogo && (
              <div className="pt-2">
                <p className="text-xs font-medium">Logo</p>
                <p className="text-2xs text-muted-foreground">
                  {tienda.cUrlLogo}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Store className="h-4 w-4" /> Membresía
            </CardTitle>
            <CardDescription>
              Plan y fecha de vencimiento de la suscripción.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Plan actual
              </p>
              <p className="text-2xl font-semibold tabular-nums">
                {tienda.nPlanFK ?? "—"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Calendar className="h-3 w-3" /> Vencimiento
              </p>
              <p className="text-sm">
                {formatDate(tienda.dFechaVencimientoSuscripcion)}
              </p>
            </div>

            {canUpdate && (
              <MembresiaForm
                id={tienda.nTiendaID}
                nPlanFK={tienda.nPlanFK}
                fechaVencimiento={fechaVenceStr}
              />
            )}

            {canApprove && tienda.eEstadoTienda === "Pendiente" && (
              <ApproveButton id={tienda.nTiendaID} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </p>
      <p className="text-sm">{value}</p>
    </div>
  );
}
