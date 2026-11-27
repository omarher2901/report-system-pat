import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "./cn";

type Variante = "primario" | "secundario" | "fantasma" | "peligro" | "blanco" | "contornoClaro";
type Tamano = "sm" | "md" | "lg" | "icono";

const variantes: Record<Variante, string> = {
  primario:
    "text-white bg-linear-to-r from-blue-600 to-indigo-600 shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/30 hover:brightness-110",
  secundario: "bg-surface text-ink border border-border shadow-xs hover:bg-surface-2",
  fantasma: "text-ink-2 hover:bg-surface-2 hover:text-ink",
  peligro: "text-white bg-red-600 shadow-md shadow-red-600/20 hover:bg-red-700",
  // Para usarse sobre fondos de color (p. ej. la tarjeta de bienvenida)
  blanco: "bg-white text-indigo-700 shadow-lg hover:bg-blue-50",
  contornoClaro: "text-white ring-1 ring-white/30 hover:bg-white/10",
};

const tamanos: Record<Tamano, string> = {
  sm: "h-9 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-5 text-base gap-2 rounded-xl",
  icono: "h-10 w-10 rounded-xl",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  tamano?: Tamano;
  icono?: ReactNode;
  cargando?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variante = "secundario", tamano = "md", icono, cargando, className, children, disabled, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || cargando}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-all duration-150",
        "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        variantes[variante],
        tamanos[tamano],
        className,
      )}
      {...props}
    >
      {cargando ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icono}
      {children}
    </button>
  );
});
