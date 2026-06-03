"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Plus, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRolAction, type RolFormState } from "./actions";

const INITIAL: RolFormState = { ok: false };

export function CreateRolForm() {
  const [state, formAction] = useActionState(createRolAction, INITIAL);

  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {state.message && !state.ok && (
        <div
          role="alert"
          className="md:col-span-3 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}
      {state.message && state.ok && (
        <div
          role="status"
          className="md:col-span-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400"
        >
          {state.message}
        </div>
      )}

      <div className="space-y-1.5 md:col-span-1">
        <Label htmlFor="cNombre">Nombre</Label>
        <Input
          id="cNombre"
          name="cNombre"
          placeholder="ADMIN_AUDITOR"
          required
          aria-invalid={Boolean(state.fieldErrors?.cNombre) || undefined}
        />
        {state.fieldErrors?.cNombre && (
          <p className="text-2xs text-destructive">{state.fieldErrors.cNombre}</p>
        )}
      </div>

      <div className="space-y-1.5 md:col-span-2">
        <Label htmlFor="cDescripcion">Descripción</Label>
        <Input
          id="cDescripcion"
          name="cDescripcion"
          placeholder="Auditor con acceso de sólo lectura"
        />
        {state.fieldErrors?.cDescripcion && (
          <p className="text-2xs text-destructive">
            {state.fieldErrors.cDescripcion}
          </p>
        )}
      </div>

      <div className="md:col-span-3 flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      <Plus className="h-4 w-4" />
      {pending ? "Creando…" : "Crear rol"}
    </Button>
  );
}
