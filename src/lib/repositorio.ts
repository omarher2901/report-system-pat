import { abrirDB, finTransaccion, promesa, STORE_EVIDENCIAS, STORE_REPORTES } from "./db";
import { nuevoId } from "./id";
import type { Reporte } from "../types/reporte";

interface EvidenciaRegistro {
  id: string;
  reporteId: string;
  blob: Blob;
  creadoEn: string;
}

interface Respaldo {
  app: "report-system";
  formato: 1;
  exportadoEn: string;
  reportes: Reporte[];
  evidencias: { id: string; reporteId: string; tipo: string; datos: string; creadoEn: string }[];
}

type Escucha = () => void;
const escuchas = new Set<Escucha>();

/** Notifica a la interfaz que los datos cambiaron. */
function notificar() {
  for (const e of escuchas) e();
}

export function suscribirCambios(e: Escucha): () => void {
  escuchas.add(e);
  return () => escuchas.delete(e);
}

function ordenarRecientes(a: Reporte, b: Reporte) {
  return b.actualizadoEn.localeCompare(a.actualizadoEn);
}

export async function listarReportes(): Promise<Reporte[]> {
  const db = await abrirDB();
  const tx = db.transaction(STORE_REPORTES, "readonly");
  const todos = await promesa(tx.objectStore(STORE_REPORTES).getAll() as IDBRequest<Reporte[]>);
  return todos.sort(ordenarRecientes);
}

export async function obtenerReporte(id: string): Promise<Reporte | undefined> {
  const db = await abrirDB();
  const tx = db.transaction(STORE_REPORTES, "readonly");
  return promesa(tx.objectStore(STORE_REPORTES).get(id) as IDBRequest<Reporte | undefined>);
}

export async function obtenerEvidencias(ids: string[]): Promise<Map<string, Blob>> {
  const resultado = new Map<string, Blob>();
  if (ids.length === 0) return resultado;
  const db = await abrirDB();
  const tx = db.transaction(STORE_EVIDENCIAS, "readonly");
  const store = tx.objectStore(STORE_EVIDENCIAS);
  const registros = await Promise.all(
    ids.map((id) => promesa(store.get(id) as IDBRequest<EvidenciaRegistro | undefined>)),
  );
  for (const r of registros) if (r) resultado.set(r.id, r.blob);
  return resultado;
}

/**
 * Guarda el reporte y sus evidencias nuevas en una sola transacción.
 * Las evidencias que el reporte ya no referencia se eliminan.
 */
export async function guardarReporte(reporte: Reporte, nuevas: Map<string, Blob>): Promise<void> {
  const db = await abrirDB();
  const tx = db.transaction([STORE_REPORTES, STORE_EVIDENCIAS], "readwrite");
  const reportes = tx.objectStore(STORE_REPORTES);
  const evidencias = tx.objectStore(STORE_EVIDENCIAS);
  const referenciadas = new Set(reporte.actividades.flatMap((a) => a.evidencias));

  reportes.put(reporte);
  for (const [id, blob] of nuevas) {
    if (!referenciadas.has(id)) continue;
    const registro: EvidenciaRegistro = { id, reporteId: reporte.id, blob, creadoEn: reporte.actualizadoEn };
    evidencias.put(registro);
  }
  const claves = evidencias.index("reporteId").getAllKeys(reporte.id);
  claves.onsuccess = () => {
    for (const clave of claves.result) {
      if (!referenciadas.has(String(clave))) evidencias.delete(clave);
    }
  };
  await finTransaccion(tx);
  notificar();
}

export async function eliminarReporte(id: string): Promise<void> {
  const db = await abrirDB();
  const tx = db.transaction([STORE_REPORTES, STORE_EVIDENCIAS], "readwrite");
  tx.objectStore(STORE_REPORTES).delete(id);
  const evidencias = tx.objectStore(STORE_EVIDENCIAS);
  const claves = evidencias.index("reporteId").getAllKeys(id);
  claves.onsuccess = () => {
    for (const clave of claves.result) evidencias.delete(clave);
  };
  await finTransaccion(tx);
  notificar();
}

/** Crea una copia independiente del reporte (incluye sus evidencias). */
export async function duplicarReporte(id: string): Promise<Reporte> {
  const original = await obtenerReporte(id);
  if (!original) throw new Error("El reporte ya no existe");
  const blobs = await obtenerEvidencias(original.actividades.flatMap((a) => a.evidencias));
  const ahora = new Date().toISOString();
  const nuevas = new Map<string, Blob>();
  const copia: Reporte = {
    ...original,
    id: nuevoId(),
    titulo: `${original.titulo} (copia)`,
    creadoEn: ahora,
    actualizadoEn: ahora,
    actividades: original.actividades.map((a) => ({
      ...a,
      evidencias: a.evidencias
        .filter((e) => blobs.has(e))
        .map((e) => {
          const nuevo = nuevoId();
          nuevas.set(nuevo, blobs.get(e)!);
          return nuevo;
        }),
    })),
  };
  await guardarReporte(copia, nuevas);
  return copia;
}

export async function borrarTodo(): Promise<void> {
  const db = await abrirDB();
  const tx = db.transaction([STORE_REPORTES, STORE_EVIDENCIAS], "readwrite");
  tx.objectStore(STORE_REPORTES).clear();
  tx.objectStore(STORE_EVIDENCIAS).clear();
  await finTransaccion(tx);
  notificar();
}

// ---------- Respaldo ----------

async function blobABase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binario = "";
  const bloque = 0x8000;
  for (let i = 0; i < bytes.length; i += bloque) {
    binario += String.fromCharCode(...bytes.subarray(i, i + bloque));
  }
  return btoa(binario);
}

function base64ABlob(datos: string, tipo: string): Blob {
  const binario = atob(datos);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new Blob([bytes], { type: tipo });
}

export async function exportarRespaldo(): Promise<Blob> {
  const db = await abrirDB();
  const tx = db.transaction([STORE_REPORTES, STORE_EVIDENCIAS], "readonly");
  const [reportes, evidencias] = await Promise.all([
    promesa(tx.objectStore(STORE_REPORTES).getAll() as IDBRequest<Reporte[]>),
    promesa(tx.objectStore(STORE_EVIDENCIAS).getAll() as IDBRequest<EvidenciaRegistro[]>),
  ]);
  const respaldo: Respaldo = {
    app: "report-system",
    formato: 1,
    exportadoEn: new Date().toISOString(),
    reportes: reportes.sort(ordenarRecientes),
    evidencias: await Promise.all(
      evidencias.map(async (e) => ({
        id: e.id,
        reporteId: e.reporteId,
        tipo: e.blob.type || "image/jpeg",
        datos: await blobABase64(e.blob),
        creadoEn: e.creadoEn,
      })),
    ),
  };
  return new Blob([JSON.stringify(respaldo)], { type: "application/json" });
}

function esRespaldo(x: unknown): x is Respaldo {
  if (typeof x !== "object" || x === null) return false;
  const r = x as Partial<Respaldo>;
  return r.app === "report-system" && Array.isArray(r.reportes) && Array.isArray(r.evidencias);
}

/** Importa un respaldo. Los reportes con el mismo id se reemplazan. */
export async function importarRespaldo(texto: string): Promise<number> {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error("El archivo no es un respaldo válido");
  }
  if (!esRespaldo(datos)) throw new Error("El archivo no es un respaldo de Report System");

  const db = await abrirDB();
  const tx = db.transaction([STORE_REPORTES, STORE_EVIDENCIAS], "readwrite");
  const reportes = tx.objectStore(STORE_REPORTES);
  const evidencias = tx.objectStore(STORE_EVIDENCIAS);
  for (const r of datos.reportes) {
    if (typeof r?.id === "string" && Array.isArray(r.actividades)) reportes.put(r);
  }
  for (const e of datos.evidencias) {
    const registro: EvidenciaRegistro = {
      id: e.id,
      reporteId: e.reporteId,
      blob: base64ABlob(e.datos, e.tipo),
      creadoEn: e.creadoEn,
    };
    evidencias.put(registro);
  }
  await finTransaccion(tx);
  notificar();
  return datos.reportes.length;
}
