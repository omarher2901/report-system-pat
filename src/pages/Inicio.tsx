import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, CalendarCheck2, CheckCircle2, FilePlus2, FileText, FolderSearch, Images } from "lucide-react";
import { useReportes } from "../hooks/useReportes";
import { estaCompleto, resumen } from "../lib/reporte";
import { fechaCorta, fechaLarga, hoyISO, plural, tiempoRelativo } from "../lib/formato";
import { etiquetaGrupo } from "../data/grupos";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { EstadoReporte } from "../components/reporte/EstadoReporte";

function Indicador({ icono, etiqueta, valor, detalle, retraso }: { icono: React.ReactNode; etiqueta: string; valor: string; detalle?: string; retraso: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: retraso }}>
      <Card className="h-full p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-ink-2">{etiqueta}</p>
          <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand">{icono}</span>
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-ink tabular-nums">{valor}</p>
        {detalle && <p className="mt-1 text-xs text-ink-3">{detalle}</p>}
      </Card>
    </motion.div>
  );
}

export default function Inicio() {
  const { reportes, cargando } = useReportes();

  const datos = useMemo(() => {
    const mes = hoyISO().slice(0, 7);
    let seleccionadas = 0;
    let realizadas = 0;
    let evidencias = 0;
    const porGrupo = new Map<string, number>();
    for (const r of reportes) {
      const s = resumen(r);
      seleccionadas += s.seleccionadas;
      realizadas += s.realizadas;
      evidencias += s.evidencias;
      if (r.grupo) porGrupo.set(r.grupo, (porGrupo.get(r.grupo) ?? 0) + 1);
    }
    return {
      esteMes: reportes.filter((r) => (r.fecha || r.creadoEn).startsWith(mes)).length,
      seleccionadas,
      realizadas,
      evidencias,
      incompletos: reportes.filter((r) => !estaCompleto(r)),
      grupos: [...porGrupo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6),
    };
  }, [reportes]);

  const pct = datos.seleccionadas ? Math.round((datos.realizadas / datos.seleccionadas) * 100) : 0;
  const maxGrupo = datos.grupos[0]?.[1] ?? 1;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Bienvenida */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-600 via-indigo-600 to-indigo-800 p-6 text-white shadow-xl shadow-indigo-600/20 sm:p-8 lg:p-10"
      >
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-sky-400/20 blur-3xl" aria-hidden />
        <div className="relative">
          <p className="text-sm font-medium text-blue-100 first-letter:uppercase">{fechaLarga(hoyISO())}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Bienvenido</h1>
          <p className="mt-2 max-w-xl text-blue-100 sm:text-lg">Sistema inteligente para generación automática de reportes.</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Link to="/reportes/nuevo">
              <Button tamano="lg" variante="blanco" className="w-full sm:w-auto" icono={<FilePlus2 className="size-5" aria-hidden />}>
                Nuevo reporte
              </Button>
            </Link>
            <Link to="/reportes">
              <Button tamano="lg" variante="contornoClaro" className="w-full sm:w-auto" icono={<FolderSearch className="size-5" aria-hidden />}>
                Consultar reportes
              </Button>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Indicadores */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Resumen">
        <Indicador retraso={0.05} icono={<FileText className="size-4" />} etiqueta="Reportes guardados" valor={cargando ? "–" : String(reportes.length)} />
        <Indicador retraso={0.1} icono={<CalendarCheck2 className="size-4" />} etiqueta="Este mes" valor={cargando ? "–" : String(datos.esteMes)} detalle="Por fecha del reporte" />
        <Indicador
          retraso={0.15}
          icono={<CheckCircle2 className="size-4" />}
          etiqueta="Actividades realizadas"
          valor={cargando ? "–" : `${pct}%`}
          detalle={`${datos.realizadas} de ${datos.seleccionadas}`}
        />
        <Indicador retraso={0.2} icono={<Images className="size-4" />} etiqueta="Evidencias" valor={cargando ? "–" : String(datos.evidencias)} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Recientes */}
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Reportes recientes</h2>
            {reportes.length > 0 && (
              <Link to="/reportes" className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
                Ver todos <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
          {!cargando && reportes.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-border px-4 py-10 text-center">
              <p className="text-sm text-ink-2">Aún no has guardado reportes.</p>
              <Link to="/reportes/nuevo" className="mt-2 inline-block text-sm font-medium text-brand hover:underline">
                Crear el primero
              </Link>
            </div>
          ) : (
            <ul className="-mx-2 divide-y divide-border">
              {reportes.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link to={`/reportes/${r.id}`} className="flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-surface-2">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                      <FileText className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{r.titulo || "Sin título"}</span>
                      <span className="block truncate text-xs text-ink-3">
                        {r.grupo ? etiquetaGrupo(r.grupo) : "Sin grupo"} · {fechaCorta(r.fecha)} · {tiempoRelativo(r.actualizadoEn)}
                      </span>
                    </span>
                    <span className="hidden sm:block">
                      <EstadoReporte completo={estaCompleto(r)} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          {datos.incompletos.length > 0 && (
            <Card className="border-amber-200 bg-amber-50/60 p-5 dark:border-amber-500/25 dark:bg-amber-500/5">
              <div className="flex gap-3">
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{plural(datos.incompletos.length, "reporte incompleto", "reportes incompletos")}</p>
                  <p className="mt-0.5 text-sm text-ink-2">Les falta grupo, fecha o actividades.</p>
                  <Link to="/reportes?estado=incompleto" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-amber-700 hover:underline dark:text-amber-300">
                    Revisar <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-5 sm:p-6">
            <h2 className="text-base font-semibold text-ink">Reportes por grupo</h2>
            <p className="mb-4 text-xs text-ink-3">Grupos con más reportes guardados</p>
            {datos.grupos.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-3">Sin datos todavía.</p>
            ) : (
              <ul className="space-y-3">
                {datos.grupos.map(([g, n]) => (
                  <li key={g}>
                    <Link to={`/reportes?grupo=${encodeURIComponent(g)}`} className="group block" title={`${etiquetaGrupo(g)}: ${plural(n, "reporte")}`}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-ink-2 group-hover:text-ink">{etiquetaGrupo(g)}</span>
                        <span className="font-medium text-ink tabular-nums">{n}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                        <motion.div
                          className="h-full rounded-full bg-brand"
                          initial={{ width: 0 }}
                          animate={{ width: `${(n / maxGrupo) * 100}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}