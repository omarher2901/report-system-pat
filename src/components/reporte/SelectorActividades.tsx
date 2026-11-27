import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import type { ActividadForm } from "../../types/reporte";
import { normalizar } from "../../lib/formato";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";

interface Props {
  actividades: ActividadForm[];
  onSeleccionar: (id: number, valor: boolean) => void;
  onSeleccionarVarias: (ids: number[], valor: boolean) => void;
}

export function SelectorActividades({ actividades, onSeleccionar, onSeleccionarVarias }: Props) {
  const [busqueda, setBusqueda] = useState("");
  const visibles = useMemo(() => {
    const q = normalizar(busqueda);
    return q ? actividades.filter((a) => normalizar(a.nombre).includes(q)) : actividades;
  }, [actividades, busqueda]);
  const total = actividades.filter((a) => a.seleccionada).length;
  const todasVisibles = visibles.length > 0 && visibles.every((a) => a.seleccionada);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar actividad…"
            aria-label="Buscar actividad"
            className="h-10 w-full rounded-xl border border-border bg-surface-2 pr-9 pl-9 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15 focus:outline-none"
          />
          {busqueda && (
            <button
              onClick={() => setBusqueda("")}
              className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-ink-3 hover:text-ink"
              aria-label="Limpiar búsqueda"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            tamano="sm"
            variante="fantasma"
            onClick={() => onSeleccionarVarias(visibles.map((a) => a.id), !todasVisibles)}
            disabled={visibles.length === 0}
          >
            {todasVisibles ? "Quitar visibles" : busqueda ? "Marcar visibles" : "Marcar todas"}
          </Button>
          {total > 0 && (
            <Button tamano="sm" variante="fantasma" onClick={() => onSeleccionarVarias(actividades.map((a) => a.id), false)}>
              Limpiar
            </Button>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs font-medium text-ink-3" aria-live="polite">
        {total} de {actividades.length} seleccionadas
      </p>

      <ul className="mt-2 max-h-[22rem] space-y-1.5 overflow-y-auto pr-1">
        {visibles.map((a) => (
          <li key={a.id}>
            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition",
                a.seleccionada
                  ? "border-brand/40 bg-brand-soft text-ink"
                  : "border-border bg-surface text-ink-2 hover:border-ink-3/50 hover:bg-surface-2",
              )}
            >
              <input
                type="checkbox"
                className="peer sr-only"
                checked={a.seleccionada}
                onChange={(e) => onSeleccionar(a.id, e.target.checked)}
              />
              <span
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition peer-focus-visible:ring-4 peer-focus-visible:ring-brand/25",
                  a.seleccionada ? "border-transparent bg-linear-to-br from-blue-600 to-indigo-600 text-white" : "border-ink-3/50 bg-surface",
                )}
                aria-hidden
              >
                {a.seleccionada && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1 leading-snug">{a.nombre}</span>
            </label>
          </li>
        ))}
        {visibles.length === 0 && <li className="py-6 text-center text-sm text-ink-3">Ninguna actividad coincide con “{busqueda}”.</li>}
      </ul>
    </div>
  );
}
