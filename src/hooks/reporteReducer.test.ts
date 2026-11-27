import { describe, expect, it } from "vitest";
import { reporteReducer } from "./reporteReducer";
import { crearFormVacio } from "../lib/reporte";

const inicial = () => crearFormVacio({ titulo: "T", tutor: "X" });

describe("reporteReducer", () => {
  it("actualiza campos generales sin perder el resto", () => {
    const s = reporteReducer(inicial(), { tipo: "campo", campo: "grupo", valor: "1er Cuatrimestre ITR" });
    expect(s.grupo).toBe("1er Cuatrimestre ITR");
    expect(s.titulo).toBe("T");
  });

  it("agrega evidencias (no reemplaza) y las quita una por una", () => {
    let s = reporteReducer(inicial(), { tipo: "agregarEvidencias", actividadId: 1, evidencias: [{ id: "a", url: "1" }] });
    s = reporteReducer(s, { tipo: "agregarEvidencias", actividadId: 1, evidencias: [{ id: "b", url: "2" }] });
    expect(s.actividades[0].evidencias.map((e) => e.id)).toEqual(["a", "b"]);
    s = reporteReducer(s, { tipo: "quitarEvidencia", actividadId: 1, evidenciaId: "a" });
    expect(s.actividades[0].evidencias.map((e) => e.id)).toEqual(["b"]);
  });

  it("reordena evidencias respetando los límites", () => {
    let s = reporteReducer(inicial(), {
      tipo: "agregarEvidencias",
      actividadId: 2,
      evidencias: [{ id: "a", url: "1" }, { id: "b", url: "2" }],
    });
    s = reporteReducer(s, { tipo: "moverEvidencia", actividadId: 2, evidenciaId: "b", delta: -1 });
    expect(s.actividades[1].evidencias.map((e) => e.id)).toEqual(["b", "a"]);
    const igual = reporteReducer(s, { tipo: "moverEvidencia", actividadId: 2, evidenciaId: "b", delta: -1 });
    expect(igual).toEqual(s);
  });

  it("selecciona varias actividades a la vez", () => {
    const s = reporteReducer(inicial(), { tipo: "seleccionarVarias", ids: [1, 3], valor: true });
    expect(s.actividades.filter((a) => a.seleccionada).map((a) => a.id)).toEqual([1, 3]);
  });

  it("cambios consecutivos no se pisan", () => {
    let s = inicial();
    s = reporteReducer(s, { tipo: "realizada", actividadId: 1, valor: true });
    s = reporteReducer(s, { tipo: "observacion", actividadId: 1, valor: "nota" });
    expect(s.actividades[0]).toMatchObject({ realizada: true, observacion: "nota" });
  });
});
