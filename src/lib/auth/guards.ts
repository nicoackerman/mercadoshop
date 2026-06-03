import "server-only";
import { redirect } from "next/navigation";
import { getSessionAdmin, type AdminSession } from "./session";
import type { RoleName } from "./permissions";

/**
 * Guards de servidor. Usar al inicio de cada Server Component / Server Action
 * que requiera autenticación o permisos específicos.
 *
 *   const session = await requireSession();
 *   await requirePermission(P.TIENDAS.UPDATE);
 */

export async function requireSession(): Promise<AdminSession> {
  const session = await getSessionAdmin();
  if (!session) redirect("/login");
  return session;
}

export async function requireRole(
  ...allowed: ReadonlyArray<RoleName>
): Promise<AdminSession> {
  const session = await requireSession();
  if (!allowed.some((r) => session.roles.includes(r))) {
    // Usuario autenticado sin el rol necesario. Mandamos al dashboard con
    // un mensaje en la URL (consumido en un futuro toast). Por ahora: redirect a /.
    redirect("/?error=forbidden");
  }
  return session;
}

export async function requirePermission(
  perm: string
): Promise<AdminSession> {
  const session = await requireSession();
  if (!session.permissions.has(perm)) {
    redirect("/?error=forbidden");
  }
  return session;
}
