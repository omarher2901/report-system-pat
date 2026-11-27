import { memo, useState, type ClipboardEvent } from "react";
import { motion } from "framer-motion";
import type { ActividadForm } from "../../types/reporte";
import type { Accion } from "../../hooks/reporteReducer";
import { Switch } from "../ui/Switch";
import { Textarea } from "../ui/Campos";
import { Evidencias } from "./Evidencias";
import { VisorImagenes } from "./VisorImagenes";
import { cn } from "../ui/cn";

interface Props {
  actividad: ActividadForm;
  numero: number;
  dispatch: (a: Accion) => void;
  onAgregarImagenes: (actividadId: number, archivos: Blob[]) => Promise<void>;
}

export const ActividadEditor = memo(function ActividadEditor({ actividad, numero, dispatch, onAgregarImagenes }: Props) {
  const [procesando, setProcesando] = useState(false);
  const [visor, setVisor] = useState<number | null>(null);

  const agregar = async (archivos: Blob[]) => {
    setProcesando(true);
    try {
      await onAgregarImagenes(actividad.id, archivos);
    } finally {
      setProcesando(false);
    }
  };

  // Pegar capturas en cualquier parte de la tarjeta (el texto se pega normal)
  const pegar = (e: ClipboardEvent) => {
    const imagenes = Array.from(e.clipboardData.files).filter((f) => f.type.startsWith("image/"));
    if (imagenes.length === 0) return;
    e.preventDefault();
    void agregar(imagenes);
  };

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onPaste={pegar}
      tabIndex={-1}
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs focus:outline-none"
    >
      <header className="flex items-stretch">
        <div
          className={cn(
            "w-1.5 shrink-0 transition-colors",
            actividad.realizada ? "bg-emerald-500" : "bg-linear-to-b from-blue-600 to-indigo-600",
          )}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-brand uppercase">Actividad {numero}</p>
            <h3 className="mt-1 text-[15px] leading-snug font-semibold text-ink">{actividad.nombre}</h3>
          </div>
          <Switch
            activo={actividad.realizada}
            onCambio={(valor) => dispatch({ tipo: "realizada", actividadId: actividad.id, valor })}
            etiqueta={actividad.realizada ? "Realizada" : "No realizada"}
          />
        </div>
      </header>

      <div className="space-y-4 border-t border-border p-4 sm:p-5">
        <div>
          <label htmlFor={`obs-${actividad.id}`} className="mb-1.5 block text-sm font-medium text-ink">
            Observaciones
          </label>
          <Textarea
            id={`obs-${actividad.id}`}
            placeholder="Describe cómo se desarrolló la actividad…"
            value={actividad.observacion}
            onChange={(e) => dispatch({ tipo: "observacion", actividadId: actividad.id, valor: e.target.value })}
          />
        </div>
        <Evidencias
          evidencias={actividad.evidencias}
          procesando={procesando}
          onAgregar={(a) => void agregar(a)}
          onQuitar={(evidenciaId) => dispatch({ tipo: "quitarEvidencia", actividadId: actividad.id, evidenciaId })}
          onMover={(evidenciaId, delta) => dispatch({ tipo: "moverEvidencia", actividadId: actividad.id, evidenciaId, delta })}
          onVer={setVisor}
        />
      </div>
      <VisorImagenes imagenes={actividad.evidencias.map((e) => e.url)} inicio={visor} onCerrar={() => setVisor(null)} />
    </motion.article>
  );
});
