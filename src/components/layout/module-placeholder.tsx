import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type ModulePlaceholderProps = {
  title: string;
  description: string;
  task: 3 | 4 | 5;
  bullets: string[];
  children?: ReactNode;
};

/**
 * Placeholder genérico para las páginas de módulo.
 * Se reemplaza en las Tareas 3-5 con tablas, formularios y Server Actions.
 */
export function ModulePlaceholder({
  title,
  description,
  task,
  bullets,
  children,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Badge variant="muted">Tarea {task}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Funcionalidad planificada</CardTitle>
          <CardDescription>
            Esta vista se implementa en la Tarea {task}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="ml-5 list-disc space-y-1.5 text-sm text-muted-foreground">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          {children}
        </CardContent>
      </Card>
    </div>
  );
}
