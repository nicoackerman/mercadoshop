import { NextResponse, type NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Middleware (runtime: nodejs).
 * - Verifica la firma de la cookie de sesión (HMAC-SHA256).
 * - NO consulta la DB (la DB la lee el layout de `(dashboard)` para
 *   enriquecer la sesión con roles y permisos).
 * - Redirige a /login si la cookie falta o la firma es inválida.
 *
 * El secret se inyecta vía variable de entorno. Es seguro porque
 * sólo se usa para verificar firmas; NUNCA se filtra al cliente.
 *
 * NOTA: usamos runtime `nodejs` (no `edge`) para poder importar
 * `node:crypto`. Next.js 15 soporta ambos. Si más adelante quieres
 * edge, refactoriza a Web Crypto API (`crypto.subtle.sign('HMAC', ...)`).
 */

const COOKIE_NAME = "mshop_session";

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function verifyCookie(raw: string | undefined, secret: string): boolean {
  if (!raw) return false;
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return false;
  const idStr = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = sign(idStr, secret);
  const a = Buffer.from(expected);
  const b = Buffer.from(sig);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Sólo protegemos rutas que NO son de auth
  const isAuthRoute = pathname === "/login";
  const isPublicApi = pathname.startsWith("/api/health");

  if (isAuthRoute || isPublicApi) return NextResponse.next();

  const secret = process.env.NEXTAUTH_SECRET ?? "";
  if (!secret) {
    return NextResponse.json(
      { error: "NEXTAUTH_SECRET no configurado" },
      { status: 500 }
    );
  }

  const raw = req.cookies.get(COOKIE_NAME)?.value;
  const valid = verifyCookie(raw, secret);

  if (!valid) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Forzamos Node.js runtime para poder usar `node:crypto`.
  // Edge runtime (default) no resuelve el esquema `node:` en webpack.
  runtime: "nodejs",
  matcher: [
    // Todas las rutas excepto assets, _next, y la API de health
    "/((?!_next/static|_next/image|favicon.ico|api/health).*)",
  ],
};
