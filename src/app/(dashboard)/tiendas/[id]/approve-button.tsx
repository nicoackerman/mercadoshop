"use client";

import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, AlertCircle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  approveTiendaAction,
  type TiendaActionState,
} from "../actions";

const INITIAL: TiendaActionState = { ok: false };

export function ApproveButton({ id }: { id: number }) {
  const action = approveTiendaAction.bind(null, id);
  const [state, formAction] = useActionState(action, INITIAL);
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();

  if (!open) {
    return (
      <Button
        type="button"
        size="sm"
        className="w-full"
        onClick={() => start(() => setOpen(true))}
      >
        <CheckCircle2 className="h-3 w-3" />
        Aprobar tienda
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-2 border-t pt-3">
      {state.message && !state.ok && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1.5 text-2xs text-destructive"
        >
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="space-y-1">
        <label
          htmlFor="fechaVencimiento"
          className="flex items-center gap-1 text-2xs font-medium text-muted-foreground"
        >
          <Calendar className="h-3 w-3" /> Fecha de vencimiento
        </label>
        <input
          id="fechaVencimiento"
          name="fechaVencimiento"
          type="date"
          className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
        <p className="text-2xs text-muted-foreground">
          Si lo dejas vacío: +30 días.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <SubmitButton />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setOpen(false)}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      <CheckCircle2 className="h-3 w-3" />
      {pending ? "Aprobando…" : "Confirmar aprobación"}
    </Button>
  );
}
