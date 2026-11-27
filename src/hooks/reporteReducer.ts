import type { EvidenciaVista, ReporteForm } from "../types/reporte";

type CampoGeneral = "titulo" | "tutor" | "grupo" | "fecha";

export type Accion =
  | { tipo: "cargar"; form: ReporteForm }
  | { tipo: "campo"; campo: CampoGeneral; valor: string }
  | { tipo: "seleccionar"; actividadId: number; valor: boolean }
  | { tipo: "seleccionarVarias"; ids: number[]; valor: boolean }
  | { tipo: "realizada"; actividadId: number; valor: boolean }
  | { tipo: "observacion"; actividadId: number; valor: string }
  | { tipo: "agregarEvidencias"; actividadId: number; evidencias: EvidenciaVista[] }
  | { tipo: "quitarEvidencia"; actividadId: number; evidenciaId: string }
  | { tipo: "moverEvidencia"; actividadId: number; evidenciaId: string; delta: -1 | 1 }
  | { tipo: "asignarId"; id: string; creadoEn: string };

function editarActividad(
  estado: ReporteForm,
  id: number,
  cambio: (a: ReporteForm["actividades"][number]) => ReporteForm["actividades"][number],
): ReporteForm {
  return {
    ...estado,
    actividades: estado.actividades.map((a) => (a.id === id ? cambio(a) : a)),
  };
}

export function reporteReducer(estado: ReporteForm, accion: Accion): ReporteForm {
  switch (accion.tipo) {
    case "cargar":
      return accion.form;
    case "campo":
      return { ...estado, [accion.campo]: accion.valor };
    case "seleccionar":
      return editarActividad(estado, accion.actividadId, (a) => ({ ...a, seleccionada: accion.valor }));
    case "seleccionarVarias": {
      const ids = new Set(accion.ids);
      return {
        ...estado,
        actividades: estado.actividades.map((a) => (ids.has(a.id) ? { ...a, seleccionada: accion.valor } : a)),
      };
    }
    case "realizada":
      return editarActividad(estado, accion.actividadId, (a) => ({ ...a, realizada: accion.valor }));
    case "observacion":
      return editarActividad(estado, accion.actividadId, (a) => ({ ...a, observacion: accion.valor }));
    case "agregarEvidencias":
      return editarActividad(estado, accion.actividadId, (a) => ({
        ...a,
        evidencias: [...a.evidencias, ...accion.evidencias],
      }));
    case "quitarEvidencia":
      return editarActividad(estado, accion.actividadId, (a) => ({
        ...a,
        evidencias: a.evidencias.filter((e) => e.id !== accion.evidenciaId),
      }));
    case "moverEvidencia":
      return editarActividad(estado, accion.actividadId, (a) => {
        const i = a.evidencias.findIndex((e) => e.id === accion.evidenciaId);
        const j = i + accion.delta;
        if (i < 0 || j < 0 || j >= a.evidencias.length) return a;
        const evidencias = [...a.evidencias];
        [evidencias[i], evidencias[j]] = [evidencias[j], evidencias[i]];
        return { ...a, evidencias };
      });
    case "asignarId":
      return { ...estado, id: accion.id, creadoEn: estado.creadoEn ?? accion.creadoEn };
  }
}
