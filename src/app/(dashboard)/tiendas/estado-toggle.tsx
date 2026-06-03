"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ESTADOS_TIENDA, type EstadoTienda } from "@/lib/db/models/TTienda";
import { updateEstadoTiendaAction, type TiendaActionState } from "./actions";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2 } from "lucide-react";

const INITIAL: TiendaActionState = { ok: false };

export function EstadoToggle({
  id,
  estadoActual,
}: {
  id: number;
  estadoActual: EstadoTienda;
}) {
  const action = updateEstadoTiendaAction.bind(null, id);
  const [state, formAction] = useActionState(action, INITIAL);

  // Filtrar el estado actual para no mostrar la misma opción
  const opciones = ESTADOS_TIENDA.filter((e) => e !== estadoActual);

  return (
    <form action={formAction} className="inline-flex items-center gap-1">
      <select
        name="estado"
        defaultValue=""
        aria-label="Cambiar estado"
        className="h-8 rounded-md border border-input bg-transparent px-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="" disabled>
          Cambiar…
        </option>
        {opciones.map((e) => (
          <option key={e} value={e}>
            {e}
          </option>
        ))}
      </select>
      <SubmitButton />
      {state.message && !state.ok && (
        <span
          role="alert"
          className="ml-1 inline-flex items-center gap-1 text-2xs text-destructive"
        >
          <AlertCircle className="h-3 w-3" />
          {state.message}
        </span>
      )}
      {state.message && state.ok && (
        <span
          role="status"
          className="ml-1 inline-flex items-center gap-1 text-2xs text-emerald-600"
        >
          <CheckCircle2 className="h-3 w-3" />
          {state.message}
        </span>
      )}
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" variant="outline" disabled={pending}>
      {pending ? "…" : "Aplicar"}
    </Button>
  );
}
