"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createRol,
  updateRol,
  deleteRol,
} from "@/lib/db/models/TRol";
import { requirePermission } from "@/lib/auth/guards";
import { P } from "@/lib/auth/permissions";

const rolSchema = z.object({
  cNombre: z.string().min(2, "Mínimo 2 caracteres").max(255),
  cDescripcion: z.string().max(255).default(""),
});

export type RolFormState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"cNombre" | "cDescripcion", string>>;
};

export async function createRolAction(
  _prev: RolFormState | undefined,
  formData: FormData
): Promise<RolFormState> {
  await requirePermission(P.ROLES.CREATE);

  const parsed = rolSchema.safeParse({
    cNombre: String(formData.get("cNombre") ?? "").trim(),
    cDescripcion: String(formData.get("cDescripcion") ?? "").trim(),
  });

  if (!parsed.success) {
    const fieldErrors: RolFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0];
      if (k === "cNombre" || k === "cDescripcion") {
        fieldErrors[k] = issue.message;
      }
    }
    return { ok: false, message: "Revisa los campos.", fieldErrors };
  }

  try {
    await createRol(parsed.data);
  } catch (e) {
    return {
      ok: false,
      message:
        e instanceof Error
          ? e.message
          : "No fue posible crear el rol.",
    };
  }

  revalidatePath("/roles");
  return { ok: true, message: "Rol creado." };
}

export async function updateRolAction(
  id: number,
  _prev: RolFormState | undefined,
  formData: FormData
): Promise<RolFormState> {
  await requirePermission(P.ROLES.UPDATE);

  const parsed = rolSchema.safeParse({
    cNombre: String(formData.get("cNombre") ?? "").trim(),
    cDescripcion: String(formData.get("cDescripcion") ?? "").trim(),
  });

  if (!parsed.success) {
    const fieldErrors: RolFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0];
      if (k === "cNombre" || k === "cDescripcion") fieldErrors[k] = issue.message;
    }
    return { ok: false, message: "Revisa los campos.", fieldErrors };
  }

  try {
    await updateRol(id, parsed.data);
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "No fue posible actualizar.",
    };
  }

  revalidatePath("/roles");
  revalidatePath(`/roles/${id}`);
  return { ok: true, message: "Rol actualizado." };
}

export async function deleteRolAction(id: number): Promise<void> {
  await requirePermission(P.ROLES.DELETE);
  await deleteRol(id);
  revalidatePath("/roles");
}
