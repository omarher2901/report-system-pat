import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl border border-border bg-surface shadow-xs", className)}
      {...props}
    />
  );
}

interface SeccionProps {
  titulo: ReactNode;
  descripcion?: ReactNode;
  paso?: number;
  acciones?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}

export function Seccion({ titulo, descripcion, paso, acciones, children, className, id }: SeccionProps) {
  return (
    <Card className={cn("p-5 sm:p-6", className)} id={id}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {paso !== undefined && (
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand">
              {paso}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink sm:text-lg">{titulo}</h2>
            {descripcion && <p className="mt-0.5 text-sm text-ink-2">{descripcion}</p>}
          </div>
        </div>
        {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
      </div>
      {children}
    </Card>
  );
}
