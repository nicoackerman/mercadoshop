import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware de gating de rutas.
 * - Tarea 2: placeholder. Sólo normaliza el header y deja pasar.
 * - Tarea 3: aquí se validará la cookie de sesión, se inyectará
 *   el contexto del usuario, y se redirigirá a /login si no hay sesión.
 */
export function middleware(_req: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Aplicar a todas las rutas excepto assets estáticos y API internas
    "/((?!_next/static|_next/image|favicon.ico|api/health).*)",
  ],
};
