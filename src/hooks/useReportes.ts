import { useEffect, useState } from "react";
import { listarReportes, suscribirCambios } from "../lib/repositorio";
import type { Reporte } from "../types/reporte";

/** Lista de reportes guardados, se actualiza sola cuando cambian los datos. */
export function useReportes() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    const cargar = () =>
      listarReportes()
        .then((r) => vigente && (setReportes(r), setError(null)))
        .catch((e: unknown) => vigente && setError(e instanceof Error ? e.message : "Error al leer los reportes"))
        .finally(() => vigente && setCargando(false));
    cargar();
    const desuscribir = suscribirCambios(cargar);
    return () => {
      vigente = false;
      desuscribir();
    };
  }, []);

  return { reportes, cargando, error };
}
