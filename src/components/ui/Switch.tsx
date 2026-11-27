import { cn } from "./cn";

interface SwitchProps {
  activo: boolean;
  onCambio: (valor: boolean) => void;
  etiqueta: string;
  descripcion?: string;
}

export function Switch({ activo, onCambio, etiqueta, descripcion }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => onCambio(!activo)}
      className="group flex items-center gap-3 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      <span
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200",
          activo ? "bg-emerald-500" : "bg-ink-3/40",
        )}
      >
        <span
          className={cn(
            "inline-block size-5 rounded-full bg-white shadow-sm transition-transform duration-200",
            activo ? "translate-x-5.5" : "translate-x-0.5",
          )}
        />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{etiqueta}</span>
        {descripcion && <span className="block text-xs text-ink-3">{descripcion}</span>}
      </span>
    </button>
  );
}
