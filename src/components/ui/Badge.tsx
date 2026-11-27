import type { ReactNode } from "react";
import { cn } from "./cn";

type Tono = "neutro" | "exito" | "aviso" | "peligro" | "marca";

const tonos: Record<Tono, string> = {
  neutro: "bg-surface-2 text-ink-2 ring-border",
  exito: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/25",
  aviso: "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/25",
  peligro: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/25",
  marca: "bg-brand-soft text-brand ring-brand/20",
};

export function Badge({ tono = "neutro", icono, children, className }: { tono?: Tono; icono?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        tonos[tono],
        className,
      )}
    >
      {icono}
      {children}
    </span>
  );
}
