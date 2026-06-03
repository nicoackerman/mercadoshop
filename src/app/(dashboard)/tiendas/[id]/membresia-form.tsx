"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateMembresiaAction,
  type TiendaActionState,
} from "../actions";

const INITIAL: TiendaActionState = { ok: false };

export function MembresiaForm({
  id,
  nPlanFK,
  fechaVencimiento,
}: {
  id: number;
  nPlanFK: number | null;
  fechaVencimiento: string;
}) {
  const action = updateMembresiaAction.bind(null, id);
  const [state, formAction] = useActionState(action, INITIAL);

  return (
    <form
      action={formAction}
      className="space-y-3 border-t pt-3"
    >
      {state.message && !state.ok && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1.5 text-2xs text-destructive"
        >
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}
      {state.message && state.ok && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1.5 text-2xs text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label htmlFor="nPlanFK" className="text-2xs">
            Plan ID
          </Label>
          <Input
            id="nPlanFK"
            name="nPlanFK"
            type="number"
            min="1"
            placeholder="1"
            defaultValue={nPlanFK ?? ""}
            className="h-8 text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="dFechaVencimientoSuscripcion" className="text-2xs">
            Vence
          </Label>
          <Input
            id="dFechaVencimientoSuscripcion"
            name="dFechaVencimientoSuscripcion"
            type="date"
            defaultValue={fechaVencimiento}
            className="h-8 text-xs"
          />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" className="w-full" disabled={pending}>
      <Save className="h-3 w-3" />
      {pending ? "Guardando…" : "Actualizar membresía"}
    </Button>
  );
}
