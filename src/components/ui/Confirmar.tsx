import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

export interface OpcionesConfirmar {
  titulo: string;
  mensaje?: ReactNode;
  confirmar?: string;
  cancelar?: string;
  peligro?: boolean;
}

type FnConfirmar = (o: OpcionesConfirmar) => Promise<boolean>;
const Ctx = createContext<FnConfirmar | null>(null);

export function ConfirmarProvider({ children }: { children: ReactNode }) {
  const [opciones, setOpciones] = useState<OpcionesConfirmar | null>(null);
  const resolver = useRef<(v: boolean) => void>(undefined);

  const confirmar = useCallback<FnConfirmar>((o) => {
    resolver.current?.(false);
    setOpciones(o);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const responder = useCallback((valor: boolean) => {
    resolver.current?.(valor);
    resolver.current = undefined;
    setOpciones(null);
  }, []);

  const cerrar = useCallback(() => responder(false), [responder]);

  return (
    <Ctx.Provider value={confirmar}>
      {children}
      <Modal abierto={!!opciones} onCerrar={cerrar} etiqueta={opciones?.titulo}>
        {opciones && (
          <div>
            <div className="flex gap-4">
              {opciones.peligro && (
                <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  <AlertTriangle className="size-5" />
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-ink">{opciones.titulo}</h2>
                {opciones.mensaje && <div className="mt-1.5 text-sm text-ink-2">{opciones.mensaje}</div>}
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button onClick={cerrar}>{opciones.cancelar ?? "Cancelar"}</Button>
              <Button
                variante={opciones.peligro ? "peligro" : "primario"}
                onClick={() => responder(true)}
                data-autofocus
              >
                {opciones.confirmar ?? "Aceptar"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Ctx.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirmar(): FnConfirmar {
  const fn = useContext(Ctx);
  if (!fn) throw new Error("useConfirmar debe usarse dentro de ConfirmarProvider");
  return fn;
}
