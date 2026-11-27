import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";

type Tipo = "exito" | "error" | "info";
interface Aviso {
  id: number;
  tipo: Tipo;
  mensaje: string;
}

interface Api {
  exito: (m: string) => void;
  error: (m: string) => void;
  info: (m: string) => void;
}

const Ctx = createContext<Api | null>(null);
let contador = 0;

const iconos: Record<Tipo, ReactNode> = {
  exito: <CheckCircle2 className="size-5 text-emerald-500" />,
  error: <XCircle className="size-5 text-red-500" />,
  info: <Info className="size-5 text-brand" />,
};

export function AvisosProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const quitar = useCallback((id: number) => setAvisos((a) => a.filter((x) => x.id !== id)), []);

  const agregar = useCallback(
    (tipo: Tipo, mensaje: string) => {
      const id = ++contador;
      setAvisos((a) => [...a.slice(-3), { id, tipo, mensaje }]);
      setTimeout(() => quitar(id), tipo === "error" ? 6000 : 3500);
    },
    [quitar],
  );

  const api = useMemo<Api>(
    () => ({
      exito: (m) => agregar("exito", m),
      error: (m) => agregar("error", m),
      info: (m) => agregar("info", m),
    }),
    [agregar],
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:items-end"
      >
        <AnimatePresence initial={false}>
          {avisos.map((a) => (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-border bg-surface/95 p-3.5 pr-2 shadow-xl backdrop-blur"
              role={a.tipo === "error" ? "alert" : "status"}
            >
              <span className="mt-px">{iconos[a.tipo]}</span>
              <p className="min-w-0 flex-1 text-sm text-ink">{a.mensaje}</p>
              <button
                onClick={() => quitar(a.id)}
                className="grid size-6 place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
                aria-label="Cerrar aviso"
              >
                <X className="size-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAvisos(): Api {
  const api = useContext(Ctx);
  if (!api) throw new Error("useAvisos debe usarse dentro de AvisosProvider");
  return api;
}
