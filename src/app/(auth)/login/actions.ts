"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { findByCorreo } from "@/lib/db/models/TUsuarioAdmin";
import { verifyPassword } from "@/lib/auth/hash";
import { setSessionCookie } from "@/lib/auth/session";

/**
 * Server Action: valida credenciales contra TUsuarioAdmin
 * y establece la cookie de sesión.
 */

const loginSchema = z.object({
  cCorreo: z.string().email("Correo inválido").max(255),
  cContrasena: z.string().min(1, "La contraseña es obligatoria").max(255),
});

export type LoginState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"cCorreo" | "cContrasena", string>>;
};

export async function loginAction(
  _prev: LoginState | undefined,
  formData: FormData
): Promise<LoginState> {
  const raw = {
    cCorreo: String(formData.get("cCorreo") ?? "").trim(),
    cContrasena: String(formData.get("cContrasena") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: LoginState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0];
      if (k === "cCorreo" || k === "cContrasena") {
        fieldErrors[k] = issue.message;
      }
    }
    return {
      ok: false,
      message: "Revisa los campos del formulario.",
      fieldErrors,
    };
  }

  const user = await findByCorreo(parsed.data.cCorreo);

  // Mensaje genérico para no filtrar si el correo existe o no.
  const INVALID: LoginState = {
    ok: false,
    message: "Credenciales inválidas.",
  };

  if (!user) return INVALID;
  if (user.eEstado === "Bloqueado") {
    return { ok: false, message: "Cuenta bloqueada. Contacta al Super-Admin." };
  }
  if (user.eEstado === "Inactivo") {
    return { ok: false, message: "Cuenta inactiva." };
  }

  const ok = await verifyPassword(parsed.data.cContrasena, user.cContrasena);
  if (!ok) return INVALID;

  await setSessionCookie(user.nIdUsuario);

  // Redirigir manualmente fuera del return; el redirect de Next lanza
  // una excepción especial que el runtime intercepta.
  redirect("/");
}
