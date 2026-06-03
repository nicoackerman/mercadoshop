"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Mail, Lock, AlertCircle, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loginAction, type LoginState } from "./actions";

const INITIAL: LoginState = { ok: false };

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, INITIAL);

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
        <form action={formAction} className="space-y-3" noValidate>
          {state.message && !state.ok && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{state.message}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cCorreo">Correo</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="cCorreo"
                name="cCorreo"
                type="email"
                placeholder="admin@mercadoshop.com"
                className="pl-8"
                required
                autoComplete="email"
                aria-invalid={Boolean(state.fieldErrors?.cCorreo) || undefined}
              />
            </div>
            {state.fieldErrors?.cCorreo && (
              <p className="text-2xs text-destructive">
                {state.fieldErrors.cCorreo}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cContrasena">Contraseña</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="cContrasena"
                name="cContrasena"
                type="password"
                placeholder="••••••••"
                className="pl-8"
                required
                autoComplete="current-password"
                aria-invalid={
                  Boolean(state.fieldErrors?.cContrasena) || undefined
                }
              />
            </div>
            {state.fieldErrors?.cContrasena && (
              <p className="text-2xs text-destructive">
                {state.fieldErrors.cContrasena}
              </p>
            )}
          </div>

          <SubmitButton />
        </form>

        <p className="text-center text-2xs text-muted-foreground">
          Credenciales de desarrollo:{" "}
          <code className="rounded bg-muted px-1 py-0.5">
            admin@mercadoshop.com
          </code>{" "}
          /{" "}
          <code className="rounded bg-muted px-1 py-0.5">Admin123*</code>
        </p>
      </CardContent>
    </Card>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Verificando…" : "Ingresar"}
    </Button>
  );
}
