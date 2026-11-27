import type { ReactNode } from "react";

export function Vacio({ icono, titulo, descripcion, accion }: { icono: ReactNode; titulo: string; descripcion?: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border px-6 py-12 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">{icono}</div>
      <h3 className="text-base font-semibold text-ink">{titulo}</h3>
      {descripcion && <p className="mt-1 max-w-sm text-sm text-ink-2">{descripcion}</p>}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}
