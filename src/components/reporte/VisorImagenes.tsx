import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface Props {
  imagenes: string[];
  inicio: number | null;
  onCerrar: () => void;
}

/** Visor de imágenes a pantalla completa con navegación por teclado. */
export function VisorImagenes({ imagenes, inicio, onCerrar }: Props) {
  const [indice, setIndice] = useState(inicio ?? 0);
  const [inicioPrevio, setInicioPrevio] = useState(inicio);
  if (inicio !== inicioPrevio) {
    setInicioPrevio(inicio);
    if (inicio !== null) setIndice(inicio);
  }
  const abierto = inicio !== null && imagenes.length > 0;
  const total = imagenes.length;
  const mover = useCallback((d: number) => setIndice((i) => (i + d + total) % total), [total]);

  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      if (e.key === "ArrowRight") mover(1);
      if (e.key === "ArrowLeft") mover(-1);
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [abierto, mover, onCerrar]);

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCerrar}
          role="dialog"
          aria-modal="true"
          aria-label="Visor de evidencias"
        >
          <motion.img
            key={indice}
            src={imagenes[Math.min(indice, total - 1)]}
            alt={`Evidencia ${indice + 1} de ${total}`}
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={onCerrar}
            className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Cerrar visor"
          >
            <X className="size-5" />
          </button>
          {total > 1 && (
            <>
              <button
                onClick={(e) => (e.stopPropagation(), mover(-1))}
                className="absolute left-3 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Anterior"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                onClick={(e) => (e.stopPropagation(), mover(1))}
                className="absolute right-3 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Siguiente"
              >
                <ChevronRight className="size-6" />
              </button>
              <p className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] rounded-full bg-white/10 px-3 py-1 text-sm text-white">
                {indice + 1} / {total}
              </p>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
