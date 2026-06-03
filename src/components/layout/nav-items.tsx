import Link from "next/link";
import {
  LayoutDashboard,
  Store,
  Users,
  UserCog,
  ShieldCheck,
  MessageSquare,
  CreditCard,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  moduleCode: string;
  badge?: string | number;
};

export const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, moduleCode: "DASHBOARD" },
  { href: "/tiendas", label: "Tiendas", icon: Store, moduleCode: "TIENDAS" },
  { href: "/usuarios", label: "Usuarios", icon: Users, moduleCode: "USUARIOS" },
  { href: "/roles", label: "Roles", icon: UserCog, moduleCode: "ROLES" },
  { href: "/permisos", label: "Permisos", icon: ShieldCheck, moduleCode: "PERMISOS" },
  { href: "/pqrs", label: "PQRS", icon: MessageSquare, moduleCode: "PQRS" },
  {
    href: "/membresias",
    label: "Membresías",
    icon: CreditCard,
    moduleCode: "MEMBRESIAS",
  },
  {
    href: "/configuracion",
    label: "Configuración",
    icon: Settings,
    moduleCode: "CONFIG",
  },
];

export function isActivePath(currentPath: string, itemHref: string): boolean {
  if (itemHref === "/") return currentPath === "/";
  return currentPath === itemHref || currentPath.startsWith(itemHref + "/");
}

export function NavLink({
  item,
  active,
  collapsed = false,
}: {
  item: NavItem;
  active: boolean;
  collapsed?: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        collapsed && "justify-center px-0"
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {active && (
        <span className="absolute inset-y-1 left-0 w-0.5 rounded-r bg-primary" />
      )}
    </Link>
  );
}
