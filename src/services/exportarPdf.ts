import { aPdfProps, nombreArchivoPdf, reporteAForm } from "../lib/reporte";
import { obtenerEvidencias } from "../lib/repositorio";
import { descargarBlob } from "../lib/descargas";
import type { Reporte, ReporteForm } from "../types/reporte";

/** El generador de PDF es pesado: se carga solo cuando se usa. */
async function generador() {
  return (await import("./pdf")).generarPdf;
}

export async function descargarPdfDeFormulario(form: ReporteForm): Promise<void> {
  const generarPdf = await generador();
  const blob = await generarPdf(aPdfProps(form));
  descargarBlob(blob, nombreArchivoPdf(form));
}

export async function descargarPdfDeReporte(reporte: Reporte): Promise<void> {
  const [generarPdf, blobs] = await Promise.all([
    generador(),
    obtenerEvidencias(reporte.actividades.flatMap((a) => a.evidencias)),
  ]);
  const urls = new Map<string, string>();
  for (const [id, blob] of blobs) urls.set(id, URL.createObjectURL(blob));
  try {
    const blob = await generarPdf(aPdfProps(reporteAForm(reporte, urls)));
    descargarBlob(blob, nombreArchivoPdf(reporte));
  } finally {
    urls.forEach((u) => URL.revokeObjectURL(u));
  }
}
