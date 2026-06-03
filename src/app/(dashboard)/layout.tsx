import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { requireSession } from "@/lib/auth/guards";

/**
 * Layout del grupo `(dashboard)`.
 * Estructura: Sidebar (fija) | (Navbar + Breadcrumbs + {children}).
 *
 * `requireSession()` lee la cookie validada por el middleware, hidrata
 * la sesión desde la DB y redirige a /login si algo falla.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireSession();

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Navbar />
        <Breadcrumbs />
        <main className="flex-1 px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>
    </div>
  );
}
