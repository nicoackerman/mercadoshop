"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteRolAction } from "./actions";

export function DeleteRolButton({
  id,
  name,
}: {
  id: number;
  name: string;
}) {
  const [pending, start] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={pending}
      className="text-destructive hover:text-destructive"
      onClick={() => {
        if (
          !confirm(
            `¿Eliminar el rol "${name}"? Esta acción no se puede deshacer.`
          )
        ) {
          return;
        }
        start(async () => {
          try {
            await deleteRolAction(id);
          } catch (e) {
            alert(
              e instanceof Error
                ? e.message
                : "No fue posible eliminar el rol."
            );
          }
        });
      }}
    >
      <Trash2 className="h-4 w-4" />
      {pending ? "…" : ""}
    </Button>
  );
}
