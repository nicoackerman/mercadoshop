"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, isActivePath, type NavItem } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname() ?? "/";

  return (
    <aside
      className={cn(
        "hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex",
        "sticky top-0"
      )}
      aria-label="Navegación principal"
    >
      <Brand />
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin">
        {NAV_ITEMS.map((item) => (
          <SidebarLink
            key={item.href}
            item={item}
            active={isActivePath(pathname, item.href)}
          />
        ))}
      </nav>
      <Footer />
    </aside>
  );
}

function Brand() {
  return (
    <Link
      href="/"
      className="flex h-16 items-center gap-2 border-b border-sidebar-border px-5"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Store className="h-4 w-4" />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-sm font-semibold">MercadoShop</span>
        <span className="text-2xs uppercase tracking-wider text-muted-foreground">
          Admin Central
        </span>
      </div>
    </Link>
  );
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{item.label}</span>
      {active && (
        <span className="absolute inset-y-2 right-2 h-1.5 w-1.5 rounded-full bg-primary" />
      )}
    </Link>
  );
}

function Footer() {
  return (
    <div className="border-t border-sidebar-border px-5 py-3 text-2xs text-muted-foreground">
      <div className="font-medium">Will-Cloud · v0.1.0</div>
      <div className="mt-0.5">Panel de Administración</div>
    </div>
  );
}
