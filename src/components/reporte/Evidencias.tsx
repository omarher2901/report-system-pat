import { useRef, useState, type DragEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Maximize2, Trash2 } from "lucide-react";
import type { EvidenciaVista } from "../../types/reporte";
import { esImagen } from "../../lib/imagenes";
import { cn } from "../ui/cn";

const ES_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const ES_TACTIL = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
const ATAJO_CAPTURA = ES_MAC ? "Cmd + Shift + 4" : "Win + Shift + S";

interface Props {
  evidencias: EvidenciaVista[];
  procesando: boolean;
  onAgregar: (archivos: File[]) => void;
  onQuitar: (id: string) => void;
  onMover: (id: string, delta: -1 | 1) => void;
  onVer: (indice: number) => void;
}

export function Evidencias({ evidencias, procesando, onAgregar, onQuitar, onMover, onVer }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [arrastrando, setArrastrando] = useState(false);

  const soltar = (e: DragEvent) => {
    e.preventDefault();
    setArrastrando(false);
    const archivos = Array.from(e.dataTransfer.files).filter(esImagen);
    if (archivos.length) onAgregar(archivos);
  };

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-ink">Evidencias</p>
        {evidencias.length > 0 && <p className="text-xs text-ink-3">{evidencias.length} imagen(es)</p>}
      </div>

      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={soltar}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          arrastrando ? "border-brand bg-brand-soft" : "border-border bg-surface-2 hover:border-brand/50 hover:bg-brand-soft/60",
        )}
      >
        {procesando ? (
          <Loader2 className="size-6 animate-spin text-brand" aria-hidden />
        ) : (
          <ImagePlus className="size-6 text-brand" aria-hidden />
        )}
        <span className="text-sm font-medium text-ink">
          {procesando ? "Procesando imágenes…" : ES_TACTIL ? "Toca para elegir o tomar una foto" : "Arrastra imágenes o haz clic para elegir"}
        </span>
        {!ES_TACTIL && (
          <span className="text-xs text-ink-3">
            También puedes pegar una captura con <kbd className="font-sans font-semibold">{ES_MAC ? "Cmd" : "Ctrl"} + V</kbd> · Captura:{" "}
            <kbd className="font-sans font-semibold">{ATAJO_CAPTURA}</kbd>
          </span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const archivos = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (archivos.length) onAgregar(archivos);
        }}
      />

      {evidencias.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <AnimatePresence initial={false}>
            {evidencias.map((ev, i) => (
              <motion.li
                key={ev.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface-2"
              >
                <img src={ev.url} alt={`Evidencia ${i + 1}`} className="size-full object-cover" />
                <span className="absolute top-1.5 left-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {i + 1}
                </span>
                <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-linear-to-t from-black/70 to-transparent p-1.5 pt-6 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                  <div className="flex gap-1">
                    <BotonMini etiqueta="Mover a la izquierda" onClick={() => onMover(ev.id, -1)} disabled={i === 0}>
                      <ChevronLeft className="size-4" />
                    </BotonMini>
                    <BotonMini etiqueta="Mover a la derecha" onClick={() => onMover(ev.id, 1)} disabled={i === evidencias.length - 1}>
                      <ChevronRight className="size-4" />
                    </BotonMini>
                  </div>
                  <div className="flex gap-1">
                    <BotonMini etiqueta="Ver en grande" onClick={() => onVer(i)}>
                      <Maximize2 className="size-3.5" />
                    </BotonMini>
                    <BotonMini etiqueta="Quitar imagen" onClick={() => onQuitar(ev.id)} peligro>
                      <Trash2 className="size-3.5" />
                    </BotonMini>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

function BotonMini({
  etiqueta,
  onClick,
  disabled,
  peligro,
  children,
}: {
  etiqueta: string;
  onClick: () => void;
  disabled?: boolean;
  peligro?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={etiqueta}
      aria-label={etiqueta}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "grid size-7 place-items-center rounded-md bg-white/90 text-slate-800 shadow-sm transition hover:bg-white disabled:opacity-30",
        peligro && "hover:bg-red-600 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}
