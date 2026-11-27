import { useCallback, useEffect, useRef, useState } from "react";
import { useBlocker, useNavigate, useParams } from "react-router-dom";
import { Download, Eye, ListChecks, PencilLine, Save } from "lucide-react";
import { useEditorReporte } from "../hooks/useEditorReporte";
import { estaCompleto, faltantes, resumen } from "../lib/reporte";
import { descargarPdfDeFormulario } from "../services/exportarPdf";
import { GRUPOS } from "../data/grupos";
import { Encabezado } from "../components/layout/Encabezado";
import { Seccion } from "../components/ui/Card";
import { Campo, Input, Select } from "../components/ui/Campos";
import { Button } from "../components/ui/Button";
import { Vacio } from "../components/ui/Vacio";
import { Cargando } from "../components/ui/Cargando";
import { Badge } from "../components/ui/Badge";
import { cn } from "../components/ui/cn";
import { useAvisos } from "../components/ui/Avisos";
import { useConfirmar } from "../components/ui/Confirmar";
import { SelectorActividades } from "../components/reporte/SelectorActividades";
import { ActividadEditor } from "../components/reporte/ActividadEditor";
import { VistaPrevia } from "../components/reporte/VistaPrevia";
import { EstadoReporte } from "../components/reporte/EstadoReporte";
import NoEncontrado from "./NoEncontrado";

type Vista = "editar" | "previa";

export default function EditorReporte() {
  const { id } = useParams();
  const navigate = useNavigate();
  const avisos = useAvisos();
  const confirmar = useConfirmar();
  const { form, dispatch, carga, guardando, sinGuardar, agregarImagenes, guardar } = useEditorReporte(id);
  const [vista, setVista] = useState<Vista>("editar");
  const [exportando, setExportando] = useState(false);
  const [intentoPdf, setIntentoPdf] = useState(false);

  // ---- Protección contra salir con cambios sin guardar ----
  const sinGuardarRef = useRef(sinGuardar);
  const permitirSalida = useRef(false);
  useEffect(() => {
    sinGuardarRef.current = sinGuardar;
  }, [sinGuardar]);
  useEffect(() => {
    permitirSalida.current = false;
  }, [id]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      sinGuardarRef.current && !permitirSalida.current && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    confirmar({
      titulo: "Tienes cambios sin guardar",
      mensaje: "Si sales ahora, los cambios de este reporte se perderán.",
      confirmar: "Salir sin guardar",
      cancelar: "Seguir editando",
      peligro: true,
    }).then((salir) => (salir ? blocker.proceed() : blocker.reset()));
  }, [blocker, confirmar]);

  useEffect(() => {
    if (!sinGuardar) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [sinGuardar]);

  // ---- Acciones ----
  const onGuardar = useCallback(
    async (silencioso = false) => {
      try {
        const reporte = await guardar();
        if (!silencioso) avisos.exito("Reporte guardado");
        if (id !== reporte.id) {
          permitirSalida.current = true;
          navigate(`/reportes/${reporte.id}/editar`, { replace: true, state: { conservar: true } });
        }
        return true;
      } catch {
        avisos.error("No se pudo guardar el reporte. Inténtalo de nuevo.");
        return false;
      }
    },
    [guardar, avisos, id, navigate],
  );

  const onPdf = async () => {
    setIntentoPdf(true);
    const falta = faltantes(form);
    if (falta.length) {
      const seguir = await confirmar({
        titulo: "El reporte está incompleto",
        mensaje: (
          <>
            Falta: <strong className="text-ink">{falta.join(", ")}</strong>. ¿Quieres generar el PDF de todos modos?
          </>
        ),
        confirmar: "Generar PDF",
        cancelar: "Completar",
      });
      if (!seguir) return;
    }
    setExportando(true);
    try {
      if (!(await onGuardar(true))) return;
      await descargarPdfDeFormulario(form);
      avisos.exito("Reporte guardado y PDF generado");
    } catch {
      avisos.error("No se pudo generar el PDF.");
    } finally {
      setExportando(false);
    }
  };

  // Ctrl/Cmd + S para guardar
  const guardarRef = useRef(onGuardar);
  useEffect(() => {
    guardarRef.current = onGuardar;
  }, [onGuardar]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void guardarRef.current();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  const onAgregarImagenes = useCallback(
    async (actividadId: number, archivos: Blob[]) => {
      const { errores } = await agregarImagenes(actividadId, archivos);
      if (errores.length) avisos.error(errores[0]);
    },
    [agregarImagenes, avisos],
  );

  if (carga === "cargando") return <Cargando texto="Abriendo reporte…" />;
  if (carga === "noEncontrado") return <NoEncontrado mensaje="Este reporte no existe o fue eliminado." />;

  const seleccionadas = form.actividades.filter((a) => a.seleccionada);
  const { realizadas, evidencias } = resumen(form);
  const ocupado = guardando || exportando;
  const errorCampo = (valor: string, mensaje: string) => (intentoPdf && !valor ? mensaje : undefined);

  const botonesAccion = (
    <>
      <Button icono={<Save className="size-4" aria-hidden />} onClick={() => void onGuardar()} cargando={guardando && !exportando} disabled={ocupado}>
        Guardar
      </Button>
      <Button
        variante="primario"
        icono={<Download className="size-4" aria-hidden />}
        onClick={() => void onPdf()}
        cargando={exportando}
        disabled={ocupado}
      >
        <span className="sm:hidden">PDF</span>
        <span className="hidden sm:inline">Guardar y descargar PDF</span>
      </Button>
    </>
  );

  return (
    <>
      <Encabezado
        volver={{ a: form.id ? `/reportes/${form.id}` : "/reportes", etiqueta: form.id ? "Ver reporte" : "Consultas" }}
        titulo={form.id ? "Editar reporte" : "Nuevo reporte"}
        extra={
          <div className="flex items-center gap-2">
            <EstadoReporte completo={estaCompleto(form)} />
            {sinGuardar && (
              <Badge tono="neutro" icono={<span className="size-1.5 rounded-full bg-amber-500" />}>
                Sin guardar
              </Badge>
            )}
          </div>
        }
        descripcion="Completa la información, elige las actividades y adjunta sus evidencias."
        acciones={<div className="hidden gap-2 lg:flex">{botonesAccion}</div>}
      />

      {/* Pestañas para pantallas sin espacio para dos columnas */}
      <div className="sticky top-14 z-20 -mx-4 mb-5 bg-bg/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 xl:hidden">
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface p-1" role="tablist">
          {(
            [
              ["editar", "Editar", PencilLine],
              ["previa", "Vista previa", Eye],
            ] as const
          ).map(([valor, etiqueta, Icono]) => (
            <button
              key={valor}
              role="tab"
              aria-selected={vista === valor}
              onClick={() => {
                setVista(valor);
                window.scrollTo({ top: 0 });
              }}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition",
                vista === valor ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow" : "text-ink-2 hover:text-ink",
              )}
            >
              <Icono className="size-4" aria-hidden />
              {etiqueta}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.75fr)]">
        <div className={cn("min-w-0 space-y-6", vista === "previa" && "hidden xl:block")}>
          <Seccion paso={1} titulo="Información general" descripcion="Datos que aparecen en la portada del reporte.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Título del reporte" className="sm:col-span-2">
                {(cid) => (
                  <Input
                    id={cid}
                    value={form.titulo}
                    placeholder="Título del reporte"
                    onChange={(e) => dispatch({ tipo: "campo", campo: "titulo", valor: e.target.value })}
                  />
                )}
              </Campo>
              <Campo etiqueta="Tutor" className="sm:col-span-2">
                {(cid) => (
                  <Input
                    id={cid}
                    value={form.tutor}
                    placeholder="Nombre del tutor"
                    autoComplete="name"
                    onChange={(e) => dispatch({ tipo: "campo", campo: "tutor", valor: e.target.value })}
                  />
                )}
              </Campo>
              <Campo etiqueta="Grupo" requerido error={errorCampo(form.grupo, "Selecciona un grupo")}>
                {(cid) => (
                  <Select
                    id={cid}
                    value={form.grupo}
                    onChange={(e) => dispatch({ tipo: "campo", campo: "grupo", valor: e.target.value })}
                  >
                    <option value="">Selecciona un grupo</option>
                    {GRUPOS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </Select>
                )}
              </Campo>
              <Campo etiqueta="Fecha" requerido error={errorCampo(form.fecha, "Elige la fecha del reporte")}>
                {(cid) => (
                  <Input
                    id={cid}
                    type="date"
                    value={form.fecha}
                    onChange={(e) => dispatch({ tipo: "campo", campo: "fecha", valor: e.target.value })}
                  />
                )}
              </Campo>
            </div>
          </Seccion>

          <Seccion
            paso={2}
            titulo="Actividades del plan"
            descripcion="Marca únicamente las actividades que formarán parte de este reporte."
          >
            <SelectorActividades
              actividades={form.actividades}
              onSeleccionar={(actividadId, valor) => dispatch({ tipo: "seleccionar", actividadId, valor })}
              onSeleccionarVarias={(ids, valor) => dispatch({ tipo: "seleccionarVarias", ids, valor })}
            />
            {intentoPdf && seleccionadas.length === 0 && (
              <p className="mt-3 text-xs text-red-600 dark:text-red-400">Selecciona al menos una actividad.</p>
            )}
          </Seccion>

          <section aria-labelledby="titulo-desarrollo">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2 px-1">
              <div className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand">3</span>
                <div>
                  <h2 id="titulo-desarrollo" className="text-base font-semibold text-ink sm:text-lg">
                    Desarrollo de actividades
                  </h2>
                  <p className="text-sm text-ink-2">Estado, observaciones y evidencias de cada actividad.</p>
                </div>
              </div>
              {seleccionadas.length > 0 && (
                <p className="text-xs font-medium text-ink-3">
                  {realizadas}/{seleccionadas.length} realizadas · {evidencias} evidencia(s)
                </p>
              )}
            </div>
            {seleccionadas.length === 0 ? (
              <Vacio
                icono={<ListChecks className="size-6" />}
                titulo="Aún no hay actividades"
                descripcion="Selecciona actividades en el paso 2 para registrar su desarrollo y evidencias."
              />
            ) : (
              <div className="space-y-4">
                {seleccionadas.map((a, i) => (
                  <ActividadEditor key={a.id} actividad={a} numero={i + 1} dispatch={dispatch} onAgregarImagenes={onAgregarImagenes} />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className={cn("min-w-0", vista === "editar" && "hidden xl:block")} aria-label="Vista previa del reporte">
          <div className="xl:sticky xl:top-6">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Eye className="size-4 text-brand" aria-hidden />
                Vista previa
              </h2>
              <span className="text-xs text-ink-3">{1 + seleccionadas.length} página(s)</span>
            </div>
            <div className="rounded-2xl bg-slate-200/60 p-3 sm:p-5 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto dark:bg-black/30">
              <VistaPrevia datos={form} className="mx-auto max-w-[640px]" />
            </div>
          </div>
        </aside>
      </div>

      {/* Barra de acciones fija en móvil y tableta */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2 [&>button]:flex-1">{botonesAccion}</div>
      </div>
    </>
  );
}

