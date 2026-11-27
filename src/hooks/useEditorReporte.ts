import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { reporteReducer } from "./reporteReducer";
import { crearFormVacio, firma, formAReporte, reporteAForm } from "../lib/reporte";
import { guardarReporte, obtenerEvidencias, obtenerReporte } from "../lib/repositorio";
import { prepararImagen } from "../lib/imagenes";
import { nuevoId } from "../lib/id";
import { obtenerAjustes } from "../lib/ajustes";
import type { EvidenciaVista, Reporte, ReporteForm } from "../types/reporte";

type Carga = "cargando" | "listo" | "noEncontrado";

/**
 * Estado completo del editor: formulario, imágenes en memoria,
 * carga desde la base de datos, guardado y detección de cambios.
 */
export function useEditorReporte(id: string | undefined) {
  const [form, dispatch] = useReducer(reporteReducer, undefined, () => crearFormVacio(obtenerAjustes()));
  const [carga, setCarga] = useState<Carga>(id ? "cargando" : "listo");
  const [guardando, setGuardando] = useState(false);
  const [firmaGuardada, setFirmaGuardada] = useState(() => firma(form));

  /** Blobs de todas las evidencias conocidas (guardadas y nuevas) */
  const blobs = useRef(new Map<string, Blob>());
  /** Evidencias agregadas que aún no están en la base de datos */
  const nuevas = useRef(new Set<string>());
  /** URLs creadas, para liberarlas al salir */
  const urls = useRef(new Map<string, string>());
  const idCargado = useRef<string | null>(null);

  // Liberar memoria al desmontar
  useEffect(() => {
    const mapa = urls.current;
    return () => {
      mapa.forEach((u) => URL.revokeObjectURL(u));
      mapa.clear();
    };
  }, []);

  // Cargar un reporte existente
  useEffect(() => {
    if (!id || idCargado.current === id) return;
    let vigente = true;
    (async () => {
      const reporte = await obtenerReporte(id);
      if (!vigente) return;
      if (!reporte) return setCarga("noEncontrado");
      // Si las imágenes no se pueden leer, el reporte se abre igual (sin ellas)
      const encontrados = await obtenerEvidencias(reporte.actividades.flatMap((a) => a.evidencias)).catch(
        () => new Map<string, Blob>(),
      );
      if (!vigente) return;
      const mapa = new Map<string, string>();
      for (const [eid, blob] of encontrados) {
        blobs.current.set(eid, blob);
        const url = URL.createObjectURL(blob);
        urls.current.set(eid, url);
        mapa.set(eid, url);
      }
      const cargado = reporteAForm(reporte, mapa);
      idCargado.current = id;
      dispatch({ tipo: "cargar", form: cargado });
      setFirmaGuardada(firma(cargado));
      setCarga("listo");
    })().catch(() => vigente && setCarga("noEncontrado"));
    return () => {
      vigente = false;
    };
  }, [id]);

  const sinGuardar = useMemo(() => firma(form) !== firmaGuardada, [form, firmaGuardada]);

  /** Procesa archivos y los agrega como evidencias de la actividad. */
  const agregarImagenes = useCallback(async (actividadId: number, archivos: Blob[]) => {
    const agregadas: EvidenciaVista[] = [];
    const errores: string[] = [];
    for (const archivo of archivos) {
      try {
        const blob = await prepararImagen(archivo);
        const eid = nuevoId();
        const url = URL.createObjectURL(blob);
        blobs.current.set(eid, blob);
        nuevas.current.add(eid);
        urls.current.set(eid, url);
        agregadas.push({ id: eid, url });
      } catch (e) {
        errores.push(e instanceof Error ? e.message : "Imagen no válida");
      }
    }
    if (agregadas.length) dispatch({ tipo: "agregarEvidencias", actividadId, evidencias: agregadas });
    return { agregadas: agregadas.length, errores };
  }, []);

  /** Guarda en la base de datos y devuelve el reporte guardado. */
  const guardar = useCallback(async (): Promise<Reporte> => {
    setGuardando(true);
    try {
      const ahora = new Date().toISOString();
      const reporteId = form.id ?? nuevoId();
      const reporte = formAReporte(form, reporteId, ahora);
      const porGuardar = new Map<string, Blob>();
      for (const eid of nuevas.current) {
        const blob = blobs.current.get(eid);
        if (blob) porGuardar.set(eid, blob);
      }
      await guardarReporte(reporte, porGuardar);
      nuevas.current.clear();
      idCargado.current = reporteId;
      const actualizado: ReporteForm = { ...form, id: reporteId, creadoEn: reporte.creadoEn };
      dispatch({ tipo: "asignarId", id: reporteId, creadoEn: reporte.creadoEn });
      setFirmaGuardada(firma(actualizado));
      return reporte;
    } finally {
      setGuardando(false);
    }
  }, [form]);

  return { form, dispatch, carga, guardando, sinGuardar, agregarImagenes, guardar };
}
