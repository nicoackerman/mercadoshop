import { redirect } from "next/navigation";

/**
 * Redirección raíz.
 * - Tarea 2: envía a /login (sin sesión aún).
 * - Tarea 3: comprobará la cookie de sesión y enviará a /dashboard si está autenticado.
 */
export default function RootPage() {
  redirect("/login");
}
