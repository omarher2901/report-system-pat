import { Monitor, Moon, Sun } from "lucide-react";
import { actualizarAjustes, useAjustes, type Tema } from "../../lib/ajustes";
import { cn } from "../ui/cn";

const OPCIONES: { valor: Tema; etiqueta: string; icono: typeof Sun }[] = [
  { valor: "claro", etiqueta: "Claro", icono: Sun },
  { valor: "oscuro", etiqueta: "Oscuro", icono: Moon },
  { valor: "sistema", etiqueta: "Sistema", icono: Monitor },
];

/** Selector de tema; la versión compacta alterna con un solo botón. */
export function SelectorTema({ compacto }: { compacto?: boolean }) {
  const { tema } = useAjustes();

  if (compacto) {
    const i = OPCIONES.findIndex((o) => o.valor === tema);
    const siguiente = OPCIONES[(i + 1) % OPCIONES.length];
    const Icono = OPCIONES[i].icono;
    return (
      <button
        type="button"
        onClick={() => actualizarAjustes({ tema: siguiente.valor })}
        className="grid size-10 place-items-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"
        aria-label={`Tema: ${OPCIONES[i].etiqueta}. Cambiar a ${siguiente.etiqueta}`}
      >
        <Icono className="size-5" />
      </button>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1" role="radiogroup" aria-label="Tema">
      {OPCIONES.map(({ valor, etiqueta, icono: Icono }) => (
        <button
          key={valor}
          type="button"
          role="radio"
          aria-checked={tema === valor}
          title={etiqueta}
          onClick={() => actualizarAjustes({ tema: valor })}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition",
            tema === valor ? "bg-white/15 text-white shadow-sm" : "text-slate-400 hover:text-white",
          )}
        >
          <Icono className="size-3.5" aria-hidden />
          <span className="sr-only xl:not-sr-only">{etiqueta}</span>
        </button>
      ))}
    </div>
  );
}
