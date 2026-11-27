import { useEffect, useState } from "react";
import { obtenerEvidencias, obtenerReporte, suscribirCambios } from "../lib/repositorio";
import type { Reporte } from "../types/reporte";

interface Estado {
  reporte: Reporte | null;
  urls: Map<string, string>;
  cargando: boolean;
  noEncontrado: boolean;
}

/** Carga un reporte y crea URLs para sus evidencias (se liberan al desmontar). */
export function useReporte(id: string | undefined): Estado {
  const [estado, setEstado] = useState<Estado>({ reporte: null, urls: new Map(), cargando: true, noEncontrado: false });

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    let creadas: string[] = [];

    const cargar = async () => {
      const reporte = await obtenerReporte(id);
      if (!vigente) return;
      if (!reporte) {
        setEstado({ reporte: null, urls: new Map(), cargando: false, noEncontrado: true });
        return;
      }
      const blobs = await obtenerEvidencias(reporte.actividades.flatMap((a) => a.evidencias)).catch(
        () => new Map<string, Blob>(),
      );
      if (!vigente) return;
      const urls = new Map<string, string>();
      for (const [eid, blob] of blobs) urls.set(eid, URL.createObjectURL(blob));
      creadas.forEach((u) => URL.revokeObjectURL(u));
      creadas = [...urls.values()];
      setEstado({ reporte, urls, cargando: false, noEncontrado: false });
    };

    cargar().catch(() => vigente && setEstado((s) => ({ ...s, cargando: false, noEncontrado: true })));
    const desuscribir = suscribirCambios(() => void cargar());
    return () => {
      vigente = false;
      desuscribir();
      creadas.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [id]);

  return estado;
}
