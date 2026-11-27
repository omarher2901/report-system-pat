import { describe, expect, it } from "vitest";
import {
  coincideBusqueda,
  crearFormVacio,
  faltantes,
  firma,
  formAReporte,
  nombreArchivoPdf,
  reporteAForm,
  resumen,
} from "./reporte";
import { plantillaTutoria } from "../data/templates";
import { GRUPOS } from "../data/grupos";

const base = { titulo: "Plan de Accion Tutorial", tutor: "Tutor" };

describe("reporte", () => {
  it("crea el formulario con las 23 actividades de la plantilla", () => {
    const f = crearFormVacio(base);
    expect(f.actividades).toHaveLength(plantillaTutoria.length);
    expect(f.actividades.every((a) => !a.seleccionada)).toBe(true);
  });

  it("detecta lo que falta", () => {
    const f = crearFormVacio(base);
    expect(faltantes(f)).toEqual(["grupo", "fecha", "al menos una actividad"]);
    f.grupo = GRUPOS[0].value;
    f.fecha = "2026-03-01";
    f.actividades[0].seleccionada = true;
    expect(faltantes(f)).toEqual([]);
  });

  it("resume solo las actividades seleccionadas", () => {
    const f = crearFormVacio(base);
    f.actividades[0] = { ...f.actividades[0], seleccionada: true, realizada: true, evidencias: [{ id: "x", url: "u" }] };
    f.actividades[1] = { ...f.actividades[1], realizada: true };
    expect(resumen(f)).toEqual({ seleccionadas: 1, realizadas: 1, evidencias: 1 });
  });

  it("ida y vuelta formulario ↔ reporte conserva los datos", () => {
    const f = crearFormVacio(base);
    f.grupo = "2do Cuatrimestre IMT";
    f.actividades[2] = { ...f.actividades[2], seleccionada: true, observacion: "nota", evidencias: [{ id: "e1", url: "blob:1" }] };
    const r = formAReporte(f, "id1", "2026-01-01T00:00:00.000Z");
    expect(r.actividades[2].evidencias).toEqual(["e1"]);
    const f2 = reporteAForm(r, new Map([["e1", "blob:1"]]));
    expect(firma(f2)).toBe(firma(f));
  });

  it("busca sin importar acentos ni mayúsculas", () => {
    const f = crearFormVacio(base);
    f.actividades[0].seleccionada = true;
    const r = formAReporte(f, "id", "2026-01-01T00:00:00.000Z");
    expect(coincideBusqueda(r, "DIAGNOSTICO inicial")).toBe(true);
    expect(coincideBusqueda(r, "maestria")).toBe(false);
  });

  it("genera un nombre de archivo seguro", () => {
    expect(nombreArchivoPdf({ grupo: "1er Cuatrimestre ITR", fecha: "2026-03-01" })).toBe(
      "ReporteTutoria_1er_Cuatrimestre_ITR_2026-03-01.pdf",
    );
    expect(nombreArchivoPdf({ grupo: "", fecha: "" })).toBe("ReporteTutoria.pdf");
  });

  it("los valores de grupo son únicos", () => {
    expect(new Set(GRUPOS.map((g) => g.value)).size).toBe(GRUPOS.length);
  });
});
