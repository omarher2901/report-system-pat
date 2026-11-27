import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { cerrarDB } from "./db";
import {
  borrarTodo,
  duplicarReporte,
  eliminarReporte,
  exportarRespaldo,
  guardarReporte,
  importarRespaldo,
  listarReportes,
  obtenerEvidencias,
  obtenerReporte,
} from "./repositorio";
import type { Reporte } from "../types/reporte";

function reporte(id: string, evidencias: string[] = [], actualizadoEn = "2026-01-01T00:00:00.000Z"): Reporte {
  return {
    id,
    titulo: `Reporte ${id}`,
    tutor: "Tutor",
    grupo: "1er Cuatrimestre ITR",
    fecha: "2026-01-01",
    creadoEn: actualizadoEn,
    actualizadoEn,
    actividades: [
      { id: 1, nombre: "A1", seleccionada: true, realizada: true, observacion: "ok", evidencias },
    ],
  };
}

const img = (txt: string) => new Blob([txt], { type: "image/jpeg" });

beforeEach(async () => {
  await borrarTodo();
});

describe("repositorio", () => {
  it("guarda, lista (recientes primero) y obtiene", async () => {
    await guardarReporte(reporte("a", [], "2026-01-01T00:00:00.000Z"), new Map());
    await guardarReporte(reporte("b", [], "2026-02-01T00:00:00.000Z"), new Map());
    const lista = await listarReportes();
    expect(lista.map((r) => r.id)).toEqual(["b", "a"]);
    expect((await obtenerReporte("a"))?.titulo).toBe("Reporte a");
  });

  it("guarda evidencias y elimina las que ya no se usan", async () => {
    await guardarReporte(reporte("a", ["e1", "e2"]), new Map([["e1", img("1")], ["e2", img("2")]]));
    expect((await obtenerEvidencias(["e1", "e2"])).size).toBe(2);

    await guardarReporte(reporte("a", ["e2", "e3"]), new Map([["e3", img("3")]]));
    const ev = await obtenerEvidencias(["e1", "e2", "e3"]);
    expect([...ev.keys()].sort()).toEqual(["e2", "e3"]);
  });

  it("eliminar borra el reporte y sus evidencias", async () => {
    await guardarReporte(reporte("a", ["e1"]), new Map([["e1", img("1")]]));
    await eliminarReporte("a");
    expect(await obtenerReporte("a")).toBeUndefined();
    expect((await obtenerEvidencias(["e1"])).size).toBe(0);
  });

  it("duplicar copia las evidencias con ids nuevos", async () => {
    await guardarReporte(reporte("a", ["e1"]), new Map([["e1", img("1")]]));
    const copia = await duplicarReporte("a");
    expect(copia.id).not.toBe("a");
    expect(copia.titulo).toBe("Reporte a (copia)");
    const idCopia = copia.actividades[0].evidencias[0];
    expect(idCopia).not.toBe("e1");
    await eliminarReporte("a");
    expect((await obtenerEvidencias([idCopia])).size).toBe(1);
  });

  it("exporta e importa un respaldo con imágenes", async () => {
    await guardarReporte(reporte("a", ["e1"]), new Map([["e1", img("hola")]]));
    const respaldo = await (await exportarRespaldo()).text();
    await borrarTodo();
    await cerrarDB();
    expect(await listarReportes()).toHaveLength(0);

    expect(await importarRespaldo(respaldo)).toBe(1);
    const ev = await obtenerEvidencias(["e1"]);
    expect(await ev.get("e1")!.text()).toBe("hola");
  });

  it("rechaza archivos que no son respaldos", async () => {
    await expect(importarRespaldo("{}")).rejects.toThrow();
    await expect(importarRespaldo("no json")).rejects.toThrow();
  });
});
