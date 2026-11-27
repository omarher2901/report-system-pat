import { pdf } from "@react-pdf/renderer";
import ReportTemplate from "../components/pdf/ReportTemplate";
import type { ReportePdfProps } from "../types/reporte";

/** Genera el PDF con la plantilla oficial. */
export async function generarPdf(datos: ReportePdfProps): Promise<Blob> {
  return pdf(<ReportTemplate {...datos} />).toBlob();
}
