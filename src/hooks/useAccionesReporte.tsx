import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { duplicarReporte, eliminarReporte } from "../lib/repositorio";
import { descargarPdfDeReporte } from "../services/exportarPdf";
import { useAvisos } from "../components/ui/Avisos";
import { useConfirmar } from "../components/ui/Confirmar";
import type { Reporte } from "../types/reporte";

/** Acciones comunes sobre un reporte guardado (consultas y detalle). */
export function useAccionesReporte() {
  const navigate = useNavigate();
  const avisos = useAvisos();
  const confirmar = useConfirmar();
  const [exportando, setExportando] = useState<string | null>(null);

  const descargar = useCallback(
    async (r: Reporte) => {
      setExportando(r.id);
      try {
        await descargarPdfDeReporte(r);
        avisos.exito("PDF generado");
      } catch {
        avisos.error("No se pudo generar el PDF.");
      } finally {
        setExportando(null);
      }
    },
    [avisos],
  );

  const duplicar = useCallback(
    async (r: Reporte) => {
      try {
        const copia = await duplicarReporte(r.id);
        avisos.exito("Reporte duplicado");
        navigate(`/reportes/${copia.id}/editar`);
      } catch {
        avisos.error("No se pudo duplicar el reporte.");
      }
    },
    [avisos, navigate],
  );

  const eliminar = useCallback(
    async (r: Reporte, despues?: () => void) => {
      const ok = await confirmar({
        titulo: "¿Eliminar este reporte?",
        mensaje: (
          <>
            Se eliminará <strong className="text-ink">{r.titulo || "Sin título"}</strong> junto con sus evidencias. Esta acción no se
            puede deshacer.
          </>
        ),
        confirmar: "Eliminar",
        peligro: true,
      });
      if (!ok) return;
      try {
        await eliminarReporte(r.id);
        avisos.exito("Reporte eliminado");
        despues?.();
      } catch {
        avisos.error("No se pudo eliminar el reporte.");
      }
    },
    [avisos, confirmar],
  );

  return { descargar, duplicar, eliminar, exportando };
}
