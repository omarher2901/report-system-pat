import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CalendarDays, CheckCircle2, Copy, Download, Images, ListChecks, Pencil, Trash2, User, Users, XCircle } from "lucide-react";
import { useReporte } from "../hooks/useReporte";
import { useAccionesReporte } from "../hooks/useAccionesReporte";
import { estaCompleto, faltantes, reporteAForm, resumen } from "../lib/reporte";
import { fechaLarga, tiempoRelativo } from "../lib/formato";
import { etiquetaGrupo } from "../data/grupos";
import { Encabezado } from "../components/layout/Encabezado";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Menu } from "../components/ui/Menu";
import { Cargando } from "../components/ui/Cargando";
import { EstadoReporte } from "../components/reporte/EstadoReporte";
import { VistaPrevia } from "../components/reporte/VistaPrevia";
import NoEncontrado from "./NoEncontrado";

function Dato({ icono, etiqueta, valor }: { icono: React.ReactNode; etiqueta: string; valor: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-ink-2">{icono}</span>
      <div className="min-w-0">
        <p className="text-xs text-ink-3">{etiqueta}</p>
        <p className="text-sm font-medium break-words text-ink">{valor}</p>
      </div>
    </div>
  );
}

export default function DetalleReporte() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { reporte, urls, cargando, noEncontrado } = useReporte(id);
  const acciones = useAccionesReporte();
  const form = useMemo(() => (reporte ? reporteAForm(reporte, urls) : null), [reporte, urls]);

  if (cargando) return <Cargando />;
  if (noEncontrado || !reporte || !form) return <NoEncontrado mensaje="Este reporte no existe o fue eliminado." />;

  const s = resumen(reporte);
  const falta = faltantes(reporte);
  const seleccionadas = reporte.actividades.filter((a) => a.seleccionada);

  return (
    <>
      <Encabezado
        volver={{ a: "/reportes", etiqueta: "Consultas" }}
        titulo={<span className="break-words">{reporte.titulo || "Sin título"}</span>}
        extra={<EstadoReporte completo={estaCompleto(reporte)} />}
        descripcion={`Creado ${tiempoRelativo(reporte.creadoEn)} · última edición ${tiempoRelativo(reporte.actualizadoEn)}`}
        acciones={
          <>
            <Link to={`/reportes/${reporte.id}/editar`}>
              <Button icono={<Pencil className="size-4" aria-hidden />}>Editar</Button>
            </Link>
            <Button
              variante="primario"
              icono={<Download className="size-4" aria-hidden />}
              cargando={acciones.exportando === reporte.id}
              onClick={() => void acciones.descargar(reporte)}
            >
              Descargar PDF
            </Button>
            <Menu
              opciones={[
                { etiqueta: "Duplicar", icono: <Copy className="size-4" />, onClick: () => void acciones.duplicar(reporte) },
                {
                  etiqueta: "Eliminar",
                  icono: <Trash2 className="size-4" />,
                  peligro: true,
                  onClick: () => void acciones.eliminar(reporte, () => navigate("/reportes", { replace: true })),
                },
              ]}
            />
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="order-2 min-w-0 lg:order-1">
          <div className="rounded-2xl bg-slate-200/60 p-3 sm:p-6 dark:bg-black/30">
            <VistaPrevia datos={form} className="mx-auto max-w-[720px]" />
          </div>
        </div>

        <div className="order-1 space-y-4 lg:order-2">
          <div className="lg:sticky lg:top-6 lg:space-y-4">
            <Card className="space-y-4 p-5">
              <Dato icono={<User className="size-4" />} etiqueta="Tutor" valor={reporte.tutor || "—"} />
              <Dato icono={<Users className="size-4" />} etiqueta="Grupo" valor={reporte.grupo ? `${etiquetaGrupo(reporte.grupo)} · ${reporte.grupo}` : "—"} />
              <Dato icono={<CalendarDays className="size-4" />} etiqueta="Fecha" valor={fechaLarga(reporte.fecha)} />
              <div className="grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
                {[
                  [ListChecks, s.seleccionadas, "Actividades"],
                  [CheckCircle2, s.realizadas, "Realizadas"],
                  [Images, s.evidencias, "Evidencias"],
                ].map(([Icono, n, etq]) => {
                  const I = Icono as typeof ListChecks;
                  return (
                    <div key={etq as string} className="rounded-xl bg-surface-2 px-2 py-3">
                      <I className="mx-auto size-4 text-ink-3" aria-hidden />
                      <p className="mt-1 text-xl font-semibold text-ink tabular-nums">{n as number}</p>
                      <p className="text-[11px] text-ink-3">{etq as string}</p>
                    </div>
                  );
                })}
              </div>
              {falta.length > 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  Falta: {falta.join(", ")}.
                </p>
              )}
            </Card>

            {seleccionadas.length > 0 && (
              <Card className="mt-4 p-5 lg:mt-0">
                <h2 className="mb-3 text-sm font-semibold text-ink">Actividades</h2>
                <ol className="space-y-2.5">
                  {seleccionadas.map((a, i) => (
                    <li key={a.id} className="flex items-start gap-2.5 text-sm">
                      {a.realizada ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-label="Realizada" />
                      ) : (
                        <XCircle className="mt-0.5 size-4 shrink-0 text-red-500" aria-label="No realizada" />
                      )}
                      <span className="min-w-0 leading-snug text-ink-2">
                        <span className="font-medium text-ink">{i + 1}.</span> {a.nombre}
                      </span>
                    </li>
                  ))}
                </ol>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
