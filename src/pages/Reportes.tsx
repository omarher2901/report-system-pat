import { useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Download, Eye, FilePlus2, FolderOpen, ImageIcon, Loader2, Pencil, Search, SearchX, Trash2, X } from "lucide-react";
import { useReportes } from "../hooks/useReportes";
import { useAccionesReporte } from "../hooks/useAccionesReporte";
import { coincideBusqueda, estaCompleto, resumen } from "../lib/reporte";
import { fechaCorta, plural, tiempoRelativo } from "../lib/formato";
import { etiquetaGrupo } from "../data/grupos";
import { Encabezado } from "../components/layout/Encabezado";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Select } from "../components/ui/Campos";
import { Menu, type OpcionMenu } from "../components/ui/Menu";
import { Vacio } from "../components/ui/Vacio";
import { Cargando } from "../components/ui/Cargando";
import { EstadoReporte } from "../components/reporte/EstadoReporte";
import type { Reporte } from "../types/reporte";

type Orden = "recientes" | "fecha" | "fechaAsc" | "titulo";

const ORDENES: Record<Orden, { etiqueta: string; fn: (a: Reporte, b: Reporte) => number }> = {
  recientes: { etiqueta: "Más recientes", fn: (a, b) => b.actualizadoEn.localeCompare(a.actualizadoEn) },
  fecha: { etiqueta: "Fecha (nueva primero)", fn: (a, b) => (b.fecha || "").localeCompare(a.fecha || "") },
  fechaAsc: { etiqueta: "Fecha (antigua primero)", fn: (a, b) => (a.fecha || "9").localeCompare(b.fecha || "9") },
  titulo: { etiqueta: "Título (A–Z)", fn: (a, b) => a.titulo.localeCompare(b.titulo, "es") },
};

export default function Reportes() {
  const { reportes, cargando, error } = useReportes();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const acciones = useAccionesReporte();

  const q = params.get("q") ?? "";
  const grupo = params.get("grupo") ?? "";
  const estado = params.get("estado") ?? "";
  const orden = (params.get("orden") as Orden) in ORDENES ? (params.get("orden") as Orden) : "recientes";

  const setParam = (clave: string, valor: string) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (valor) n.set(clave, valor);
        else n.delete(clave);
        return n;
      },
      { replace: true },
    );

  const gruposPresentes = useMemo(
    () => [...new Set(reportes.map((r) => r.grupo).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es", { numeric: true })),
    [reportes],
  );

  const filtrados = useMemo(
    () =>
      reportes
        .filter((r) => coincideBusqueda(r, q))
        .filter((r) => !grupo || r.grupo === grupo)
        .filter((r) => !estado || (estado === "completo") === estaCompleto(r))
        .sort(ORDENES[orden].fn),
    [reportes, q, grupo, estado, orden],
  );

  const hayFiltros = !!(q || grupo || estado);
  const limpiar = () => setParams({}, { replace: true });

  const opciones = (r: Reporte): OpcionMenu[] => [
    { etiqueta: "Ver reporte", icono: <Eye className="size-4" />, onClick: () => navigate(`/reportes/${r.id}`) },
    { etiqueta: "Editar", icono: <Pencil className="size-4" />, onClick: () => navigate(`/reportes/${r.id}/editar`) },
    { etiqueta: "Descargar PDF", icono: <Download className="size-4" />, onClick: () => void acciones.descargar(r) },
    { etiqueta: "Duplicar", icono: <Copy className="size-4" />, onClick: () => void acciones.duplicar(r) },
    { etiqueta: "Eliminar", icono: <Trash2 className="size-4" />, onClick: () => void acciones.eliminar(r), peligro: true },
  ];

  return (
    <>
      <Encabezado
        titulo="Consultas"
        descripcion={cargando ? "Cargando reportes…" : `${plural(reportes.length, "reporte guardado", "reportes guardados")}`}
        acciones={
          <Link to="/reportes/nuevo">
            <Button variante="primario" icono={<FilePlus2 className="size-4" aria-hidden />}>
              Nuevo reporte
            </Button>
          </Link>
        }
      />

      {error && (
        <Card className="mb-6 border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </Card>
      )}

      {cargando ? (
        <Cargando />
      ) : reportes.length === 0 ? (
        <Vacio
          icono={<FolderOpen className="size-6" />}
          titulo="Todavía no hay reportes guardados"
          descripcion="Cada reporte que crees se guardará aquí para consultarlo, editarlo o volver a descargar su PDF."
          accion={
            <Link to="/reportes/nuevo">
              <Button variante="primario" icono={<FilePlus2 className="size-4" />}>
                Crear el primer reporte
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Filtros */}
          <Card className="mb-5 p-3 sm:p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setParam("q", e.target.value)}
                  placeholder="Buscar por título, tutor, grupo, actividad u observación…"
                  aria-label="Buscar reportes"
                  className="h-11 w-full rounded-xl border border-border bg-surface-2 pr-3 pl-10 text-[15px] text-ink placeholder:text-ink-3 focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:flex">
                <Select value={grupo} onChange={(e) => setParam("grupo", e.target.value)} aria-label="Filtrar por grupo" className="col-span-2 sm:col-span-1 md:w-44">
                  <option value="">Todos los grupos</option>
                  {gruposPresentes.map((g) => (
                    <option key={g} value={g}>
                      {etiquetaGrupo(g)}
                    </option>
                  ))}
                </Select>
                <Select value={estado} onChange={(e) => setParam("estado", e.target.value)} aria-label="Filtrar por estado" className="md:w-36">
                  <option value="">Todo estado</option>
                  <option value="completo">Completos</option>
                  <option value="incompleto">Incompletos</option>
                </Select>
                <Select
                  value={orden}
                  onChange={(e) => setParam("orden", e.target.value === "recientes" ? "" : e.target.value)}
                  aria-label="Ordenar"
                  className="md:w-52"
                >
                  {Object.entries(ORDENES).map(([k, o]) => (
                    <option key={k} value={k}>
                      {o.etiqueta}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            {hayFiltros && (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                <span className="text-ink-2">{plural(filtrados.length, "resultado")}</span>
                <button onClick={limpiar} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                  <X className="size-4" aria-hidden />
                  Limpiar filtros
                </button>
              </div>
            )}
          </Card>

          {filtrados.length === 0 ? (
            <Vacio
              icono={<SearchX className="size-6" />}
              titulo="Sin resultados"
              descripcion="Ningún reporte coincide con la búsqueda o los filtros."
              accion={<Button onClick={limpiar}>Limpiar filtros</Button>}
            />
          ) : (
            <>
              {/* Tabla: escritorio */}
              <Card className="hidden overflow-visible md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-medium tracking-wide text-ink-3 uppercase">
                      <th className="px-5 py-3 font-medium">Reporte</th>
                      <th className="px-3 py-3 font-medium">Grupo</th>
                      <th className="px-3 py-3 font-medium">Fecha</th>
                      <th className="hidden px-3 py-3 font-medium lg:table-cell">Actividades</th>
                      <th className="px-3 py-3 font-medium">Estado</th>
                      <th className="w-24 px-3 py-3" aria-label="Acciones" />
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {filtrados.map((r) => {
                        const s = resumen(r);
                        return (
                          <motion.tr
                            key={r.id}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => navigate(`/reportes/${r.id}`)}
                            className="cursor-pointer border-b border-border transition last:border-0 hover:bg-surface-2"
                          >
                            <td className="max-w-0 px-5 py-3.5">
                              <Link
                                to={`/reportes/${r.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="block truncate font-semibold text-ink hover:text-brand"
                              >
                                {r.titulo || "Sin título"}
                              </Link>
                              <p className="truncate text-xs text-ink-3">
                                {r.tutor || "Sin tutor"} · editado {tiempoRelativo(r.actualizadoEn)}
                              </p>
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap text-ink-2">{r.grupo ? etiquetaGrupo(r.grupo) : "—"}</td>
                            <td className="px-3 py-3.5 whitespace-nowrap text-ink-2">{fechaCorta(r.fecha)}</td>
                            <td className="hidden px-3 py-3.5 whitespace-nowrap text-ink-2 lg:table-cell">
                              {s.realizadas}/{s.seleccionadas} realizadas
                              {s.evidencias > 0 && (
                                <span className="ml-2 inline-flex items-center gap-1 text-ink-3">
                                  <ImageIcon className="size-3.5" aria-hidden />
                                  {s.evidencias}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-3.5">
                              <EstadoReporte completo={estaCompleto(r)} />
                            </td>
                            <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => void acciones.descargar(r)}
                                  className="grid size-9 place-items-center rounded-lg text-ink-2 transition hover:bg-surface-2 hover:text-brand"
                                  aria-label="Descargar PDF"
                                  title="Descargar PDF"
                                >
                                  {acciones.exportando === r.id ? (
                                    <Loader2 className="size-4 animate-spin" />
                                  ) : (
                                    <Download className="size-4" />
                                  )}
                                </button>
                                <Menu opciones={opciones(r)} />
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </Card>

              {/* Tarjetas: móvil */}
              <ul className="space-y-3 md:hidden">
                <AnimatePresence initial={false}>
                  {filtrados.map((r) => {
                    const s = resumen(r);
                    return (
                      <motion.li key={r.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        <Card className="relative p-4 transition active:scale-[0.99]">
                          <div className="flex items-start justify-between gap-3">
                            <Link to={`/reportes/${r.id}`} className="min-w-0 flex-1 after:absolute after:inset-0 after:content-['']">
                              <p className="truncate font-semibold text-ink">{r.titulo || "Sin título"}</p>
                              <p className="mt-0.5 truncate text-sm text-ink-2">
                                {r.grupo ? etiquetaGrupo(r.grupo) : "Sin grupo"} · {fechaCorta(r.fecha)}
                              </p>
                            </Link>
                            <div className="relative z-10 -mt-1 -mr-1">
                              <Menu opciones={opciones(r)} />
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-3">
                            <EstadoReporte completo={estaCompleto(r)} />
                            <span>
                              {s.realizadas}/{s.seleccionadas} realizadas
                            </span>
                            {s.evidencias > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <ImageIcon className="size-3.5" aria-hidden />
                                {s.evidencias}
                              </span>
                            )}
                            <span className="ml-auto">{tiempoRelativo(r.actualizadoEn)}</span>
                          </div>
                        </Card>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </>
          )}
        </>
      )}
    </>
  );
}
