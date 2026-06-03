import type { ReactNode } from "react";

/**
 * Layout del grupo `(auth)`.
 * Centrado, sin sidebar, fondo neutro.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
