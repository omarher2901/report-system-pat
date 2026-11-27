/** Actividad tal como se guarda en la base de datos. */
export interface ActividadReporte {
  /** id de la actividad en la plantilla (src/data/templates.ts) */
  id: number;
  nombre: string;
  seleccionada: boolean;
  realizada: boolean;
  observacion: string;
  /** ids de las evidencias guardadas en el almacén de evidencias */
  evidencias: string[];
}

/** Reporte persistido. */
export interface Reporte {
  id: string;
  titulo: string;
  tutor: string;
  grupo: string;
  /** Fecha del reporte en formato YYYY-MM-DD (tal como la da <input type="date">) */
  fecha: string;
  actividades: ActividadReporte[];
  creadoEn: string;
  actualizadoEn: string;
}

/** Evidencia (imagen) en memoria mientras se edita o visualiza un reporte. */
export interface EvidenciaVista {
  id: string;
  /** Object URL listo para <img> o para el PDF */
  url: string;
}

/** Actividad en el formulario de edición. */
export interface ActividadForm extends Omit<ActividadReporte, "evidencias"> {
  evidencias: EvidenciaVista[];
}

/** Estado del formulario de edición. */
export interface ReporteForm {
  id: string | null;
  titulo: string;
  tutor: string;
  grupo: string;
  fecha: string;
  actividades: ActividadForm[];
  creadoEn: string | null;
}

/** Datos que recibe la plantilla del PDF (mismo contrato que la versión 1). */
export interface ActividadPdf {
  nombre: string;
  seleccionada: boolean;
  realizada: boolean;
  observacion: string;
  imagenes: string[];
}

export interface ReportePdfProps {
  titulo: string;
  tutor: string;
  grupo: string;
  fecha: string;
  actividades: ActividadPdf[];
}
