import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";

const base =
  "w-full rounded-xl border border-border bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-3 transition " +
  "hover:border-ink-3/60 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

interface CampoProps {
  etiqueta: string;
  ayuda?: ReactNode;
  error?: string;
  requerido?: boolean;
  className?: string;
  children: (id: string) => ReactNode;
}

export function Campo({ etiqueta, ayuda, error, requerido, className, children }: CampoProps) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {etiqueta}
        {requerido && <span className="ml-0.5 text-red-500" aria-hidden>*</span>}
      </label>
      {children(id)}
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : (
        ayuda && <p className="text-xs text-ink-3">{ayuda}</p>
      )}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(base, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(base, "min-h-24 resize-y py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cn("relative", className)}>
      <select className={cn(base, "h-11 appearance-none truncate pr-9")} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
    </div>
  );
}
