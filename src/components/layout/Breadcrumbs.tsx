"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const LABELS: Record<string, string> = {
  "": "Dashboard",
  tiendas: "Tiendas",
  usuarios: "Usuarios",
  roles: "Roles",
  permisos: "Permisos",
  pqrs: "PQRS",
  membresias: "Membresías",
  configuracion: "Configuración",
};

function labelFor(segment: string): string {
  if (LABELS[segment] !== undefined) return LABELS[segment]!;
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export function Breadcrumbs() {
  const pathname = usePathname() ?? "/";
  const segments = pathname.split("/").filter(Boolean);

  const crumbs: Array<{ href: string; label: string }> = [
    { href: "/", label: "Inicio" },
  ];

  let acc = "";
  for (const seg of segments) {
    acc += `/${seg}`;
    crumbs.push({ href: acc, label: labelFor(seg) });
  }

  // Si estamos exactamente en "/", reemplaza el crumb inicial
  if (segments.length === 0) {
    crumbs[0] = { href: "/", label: "Dashboard" };
  }

  return (
    <div className="border-b border-border bg-muted/30 px-4 py-2 md:px-6">
      <Breadcrumb>
        <BreadcrumbList>
          {crumbs.map((c, i) => {
            const isLast = i === crumbs.length - 1;
            return (
              <span key={c.href} className="contents">
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>{c.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={c.href}>{c.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </span>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}
