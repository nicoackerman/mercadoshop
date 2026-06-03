"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/guards";
import { setPermisosForRol } from "@/lib/db/models/TPermiso";
import { P } from "@/lib/auth/permissions";

/**
 * Server Action: reemplaza el set de permisos de un rol.
 * Recibe un FormData con un input por cada permiso (name="permiso_<ID>").
 */
export async function setPermisosRolAction(formData: FormData): Promise<void> {
  const rolId = Number(formData.get("rolId"));
  if (!Number.isInteger(rolId) || rolId <= 0) {
    throw new Error("ID de rol inválido.");
  }

  await requirePermission(P.PERMISOS.UPDATE);

  const ids: number[] = [];
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("permiso_")) continue;
    if (value !== "on" && value !== "true") continue;
    const id = Number(key.slice("permiso_".length));
    if (Number.isInteger(id) && id > 0) ids.push(id);
  }

  await setPermisosForRol(rolId, ids);
  revalidatePath("/roles");
  revalidatePath(`/roles/${rolId}`);
  revalidatePath("/permisos");
}
