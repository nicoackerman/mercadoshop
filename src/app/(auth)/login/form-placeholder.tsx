import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Store, Lock, Mail } from "lucide-react";

/**
 * Placeholder de la pantalla de Login.
 * En Tarea 3 se reemplazará por el formulario real con Server Action
 * que valida contra TUsuarioAdmin.
 */
export function LoginFormPlaceholder() {
  return (
    <Card className="border-border/60 shadow-md">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Store className="h-6 w-6" />
        </div>
        <CardTitle className="text-lg">MercadoShop · Admin Central</CardTitle>
        <CardDescription>
          Acceso para personal interno autorizado.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          className="space-y-3"
          onSubmit={(e) => e.preventDefault()}
          aria-label="Formulario de inicio de sesión (placeholder)"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Correo</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="admin@mercadoshop.com"
                className="pl-8"
                defaultValue="admin@mercadoshop.com"
                disabled
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Contraseña</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-8"
                defaultValue="Admin123*"
                disabled
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled>
            Ingresar (Tarea 3)
          </Button>
        </form>

        <p className="text-center text-2xs text-muted-foreground">
          La autenticación real se implementa en la Tarea 3.
          <br />
          Credenciales semilla: <code>admin@mercadoshop.com</code> /{" "}
          <code>Admin123*</code>
        </p>
      </CardContent>
    </Card>
  );
}
