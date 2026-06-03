import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { getSessionAdmin } from "@/lib/auth/session";
import { logoutAction } from "@/app/(dashboard)/logout/actions";

function initials(nombre: string, apellido: string): string {
  const a = (nombre?.[0] ?? "").toUpperCase();
  const b = (apellido?.[0] ?? "").toUpperCase();
  return `${a}${b}` || "U";
}

export async function UserMenu() {
  const session = await getSessionAdmin();
  if (!session) return null;

  const fullName = `${session.cNombre} ${session.cApellido}`.trim();
  const roles = session.roles.join(", ");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-md p-1 transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label="Menú de usuario"
      >
        <Avatar className="h-8 w-8">
          <AvatarFallback>{initials(session.cNombre, session.cApellido)}</AvatarFallback>
        </Avatar>
        <div className="hidden text-left text-xs leading-tight md:block">
          <div className="font-medium">{fullName}</div>
          <div className="truncate text-muted-foreground">{session.cCorreo}</div>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col">
            <span className="text-xs font-semibold normal-case text-foreground">
              {fullName}
            </span>
            <span className="text-2xs font-normal normal-case text-muted-foreground">
              {session.cCorreo}
            </span>
            <span className="mt-1 text-2xs font-normal normal-case text-muted-foreground">
              {roles}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="h-8 w-full justify-start gap-2 px-2 text-destructive hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </Button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
