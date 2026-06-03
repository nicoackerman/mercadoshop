"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  updateTiendaEstado,
  updateTiendaMembresia,
  ESTADOS_TIENDA,
  type EstadoTienda,
} from "@/lib/db/models/TTienda";
import { requirePermission } from "@/lib/auth/guards";
import { P } from "@/lib/auth/permissions";

const estadoSchema = z.enum(ESTADOS_TIENDA as unknown as [EstadoTienda, ...EstadoTienda[]]);

const membresiaSchema = z.object({
  nPlanFK: z.coerce.number().int().positive().nullable(),
  dFechaVencimientoSuscripcion: z
    .string()
    .min(1, "Fecha requerida")
    .transform((s) => new Date(s)),
});

export type TiendaActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
};

/** Cambia el estado de una tienda. Gated por P.TIENDAS.UPDATE. */
export async function updateEstadoTiendaAction(
  id: number,
  _prev: TiendaActionState | undefined,
  formData: FormData
): Promise<TiendaActionState> {
  await requirePermission(P.TIENDAS.UPDATE);

  const parsed = estadoSchema.safeParse(formData.get("estado"));
  if (!parsed.success) {
    return { ok: false, message: "Estado inválido." };
  }

  try {
    await updateTiendaEstado(id, parsed.data);
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "No fue posible actualizar.",
    };
  }

  revalidatePath("/tiendas");
  revalidatePath(`/tiendas/${id}`);
  return { ok: true, message: `Estado actualizado a "${parsed.data}".` };
}

/**
 * Aprueba una tienda Pendiente moviéndola a Activa.
 * Si se envía fechaVencimiento, la usa; si no, default +30 días.
 * Gated por P.TIENDAS.APPROVE.
 */
export async function approveTiendaAction(
  id: number,
  _prev: TiendaActionState | undefined,
  formData: FormData
): Promise<TiendaActionState> {
  await requirePermission(P.TIENDAS.APPROVE);

  const fechaStr = String(formData.get("fechaVencimiento") ?? "").trim();
  let fecha: Date;
  if (fechaStr) {
    const parsed = z
      .string()
      .min(1)
      .transform((s) => new Date(s))
      .safeParse(fechaStr);
    if (!parsed.success) {
      return { ok: false, message: "Fecha inválida." };
    }
    fecha = parsed.data;
  } else {
    fecha = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }

  try {
    await updateTiendaEstado(id, "Activa");
    await updateTiendaMembresia(id, {
      nPlanFK: 1,
      dFechaVencimientoSuscripcion: fecha,
    });
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "No fue posible aprobar.",
    };
  }

  revalidatePath("/tiendas");
  revalidatePath(`/tiendas/${id}`);
  return { ok: true, message: "Tienda aprobada y activada." };
}

/** Actualiza plan y fecha de vencimiento. Gated por P.TIENDAS.UPDATE. */
export async function updateMembresiaAction(
  id: number,
  _prev: TiendaActionState | undefined,
  formData: FormData
): Promise<TiendaActionState> {
  await requirePermission(P.TIENDAS.UPDATE);

  const parsed = membresiaSchema.safeParse({
    nPlanFK:
      formData.get("nPlanFK") && formData.get("nPlanFK") !== ""
        ? Number(formData.get("nPlanFK"))
        : null,
    dFechaVencimientoSuscripcion: formData.get("dFechaVencimientoSuscripcion"),
  });

  if (!parsed.success) {
    const fieldErrors: TiendaActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0];
      if (typeof k === "string") fieldErrors[k] = issue.message;
    }
    return { ok: false, message: "Datos inválidos.", fieldErrors };
  }

  try {
    await updateTiendaMembresia(id, parsed.data);
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "No fue posible actualizar.",
    };
  }

  revalidatePath("/tiendas");
  revalidatePath(`/tiendas/${id}`);
  return { ok: true, message: "Membresía actualizada." };
}
