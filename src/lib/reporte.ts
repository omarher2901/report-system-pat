import { plantillaTutoria } from "../data/templates";
import { normalizar } from "./formato";
import type {
  ActividadForm,
  Reporte,
  ReporteForm,
  ReportePdfProps,
} from "../types/reporte";

interface Valores {
  titulo: string;
  tutor: string;
}

export function crearFormVacio({ titulo, tutor }: Valores): ReporteForm {
  return {
    id: null,
    titulo,
    tutor,
    grupo: "",
    fecha: "",
    creadoEn: null,
    actividades: plantillaTutoria.map((a) => ({
      id: a.id,
      nombre: a.nombre,
      seleccionada: false,
      realizada: false,
      observacion: "",
      evidencias: [],
    })),
  };
}

/** Datos mínimos para evaluar un reporte, sea formulario o guardado. */
interface ReporteEvaluable {
  titulo: string;
  grupo: string;
  fecha: string;
  actividades: { seleccionada: boolean; realizada: boolean; evidencias: unknown[] }[];
}

export interface Resumen {
  seleccionadas: number;
  realizadas: number;
  evidencias: number;
}

export function resumen(r: ReporteEvaluable): Resumen {
  let seleccionadas = 0;
  let realizadas = 0;
  let evidencias = 0;
  for (const a of r.actividades) {
    if (!a.seleccionada) continue;
    seleccionadas++;
    if (a.realizada) realizadas++;
    evidencias += a.evidencias.length;
  }
  return { seleccionadas, realizadas, evidencias };
}

/** Lo que le falta a un reporte para considerarse completo. */
export function faltantes(r: ReporteEvaluable): string[] {
  const f: string[] = [];
  if (!r.titulo.trim()) f.push("título");
  if (!r.grupo) f.push("grupo");
  if (!r.fecha) f.push("fecha");
  if (!r.actividades.some((a) => a.seleccionada)) f.push("al menos una actividad");
  return f;
}

export function estaCompleto(r: ReporteEvaluable): boolean {
  return faltantes(r).length === 0;
}

/** Convierte el formulario en el registro que se guarda. */
export function formAReporte(form: ReporteForm, id: string, ahora: string): Reporte {
  return {
    id,
    titulo: form.titulo,
    tutor: form.tutor,
    grupo: form.grupo,
    fecha: form.fecha,
    creadoEn: form.creadoEn ?? ahora,
    actualizadoEn: ahora,
    actividades: form.actividades.map((a) => ({
      id: a.id,
      nombre: a.nombre,
      seleccionada: a.seleccionada,
      realizada: a.realizada,
      observacion: a.observacion,
      evidencias: a.evidencias.map((e) => e.id),
    })),
  };
}

/** Convierte un reporte guardado en formulario, con las URLs de sus evidencias. */
export function reporteAForm(r: Reporte, urls: Map<string, string>): ReporteForm {
  return {
    id: r.id,
    titulo: r.titulo,
    tutor: r.tutor,
    grupo: r.grupo,
    fecha: r.fecha,
    creadoEn: r.creadoEn,
    actividades: r.actividades.map((a) => ({
      ...a,
      evidencias: a.evidencias
        .filter((id) => urls.has(id))
        .map((id) => ({ id, url: urls.get(id)! })),
    })),
  };
}

/** Firma del contenido para detectar cambios sin guardar. */
export function firma(form: ReporteForm): string {
  return JSON.stringify([
    form.titulo,
    form.tutor,
    form.grupo,
    form.fecha,
    form.actividades.map((a) => [
      a.id,
      a.seleccionada,
      a.realizada,
      a.observacion,
      a.evidencias.map((e) => e.id),
    ]),
  ]);
}

/** Props de la plantilla PDF (mismo contrato que la versión 1). */
export function aPdfProps(
  r: { titulo: string; tutor: string; grupo: string; fecha: string; actividades: ActividadForm[] },
): ReportePdfProps {
  return {
    titulo: r.titulo,
    tutor: r.tutor,
    grupo: r.grupo,
    fecha: r.fecha,
    actividades: r.actividades.map((a) => ({
      nombre: a.nombre,
      seleccionada: a.seleccionada,
      realizada: a.realizada,
      observacion: a.observacion,
      imagenes: a.evidencias.map((e) => e.url),
    })),
  };
}

export function nombreArchivoPdf(r: { grupo: string; fecha: string }): string {
  const partes = ["ReporteTutoria", r.grupo, r.fecha]
    .filter(Boolean)
    .map((p) => p.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w-]+/g, "_"));
  return `${partes.join("_")}.pdf`;
}

/** ¿El reporte coincide con el texto buscado? (título, tutor, grupo o actividades) */
export function coincideBusqueda(r: Reporte, consulta: string): boolean {
  const q = normalizar(consulta);
  if (!q) return true;
  const texto = normalizar(
    [
      r.titulo,
      r.tutor,
      r.grupo,
      ...r.actividades.filter((a) => a.seleccionada).flatMap((a) => [a.nombre, a.observacion]),
    ].join(" "),
  );
  return q.split(/\s+/).every((palabra) => texto.includes(palabra));
}
