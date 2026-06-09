import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware (runtime: edge — default en Next 15).
 * - Verifica la firma de la cookie de sesión (HMAC-SHA256) usando
 *   Web Crypto API (`crypto.subtle`) para ser compatible con Edge.
 * - NO consulta la DB (la DB la lee el layout de `(dashboard)` para
 *   enriquecer la sesión con roles y permisos).
 * - Redirige a /login si la cookie falta o la firma es inválida.
 *
 * El secret se inyecta vía variable de entorno. Es seguro porque
 * sólo se usa para verificar firmas; NUNCA se filtra al cliente.
 */

const COOKIE_NAME = "mshop_session";

const enc = new TextEncoder();

function base64UrlDecode(input: string): Uint8Array {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let str = "";
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]!);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmacSha256(secret: string, value: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return new Uint8Array(sig);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function verifyCookie(raw: string | undefined, secret: string): Promise<boolean> {
  if (!raw) return false;
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return false;
  const idStr = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = await hmacSha256(secret, idStr);
  let provided: Uint8Array;
  try {
    provided = base64UrlDecode(sig);
  } catch {
    return false;
  }
  return timingSafeEqual(expected, provided);
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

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
  const valid = await verifyCookie(raw, secret);

  if (!valid) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/health).*)",
  ],
};

// Mantener referencia para evitar tree-shake accidental
void base64UrlEncode;
