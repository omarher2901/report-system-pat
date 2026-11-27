import { useEffect, useRef, useState } from "react";
import { DatabaseBackup, HardDrive, Monitor, Moon, Sun, Trash2, Upload } from "lucide-react";
import logoIzquierda from "../assets/ITR_png.png";
import logoDerecha from "../assets/upjr.png";
import { actualizarAjustes, useAjustes, type Tema } from "../lib/ajustes";
import { borrarTodo, exportarRespaldo, importarRespaldo } from "../lib/repositorio";
import { descargarBlob } from "../lib/descargas";
import { formatoBytes, hoyISO, plural } from "../lib/formato";
import { useReportes } from "../hooks/useReportes";
import { TITULO_PREDETERMINADO, TUTOR_PREDETERMINADO } from "../data/defaults";
import { Encabezado } from "../components/layout/Encabezado";
import { Seccion } from "../components/ui/Card";
import { Campo, Input } from "../components/ui/Campos";
import { Button } from "../components/ui/Button";
import { cn } from "../components/ui/cn";
import { useAvisos } from "../components/ui/Avisos";
import { useConfirmar } from "../components/ui/Confirmar";

const TEMAS: { valor: Tema; etiqueta: string; icono: typeof Sun }[] = [
  { valor: "claro", etiqueta: "Claro", icono: Sun },
  { valor: "oscuro", etiqueta: "Oscuro", icono: Moon },
  { valor: "sistema", etiqueta: "Según el sistema", icono: Monitor },
];

export default function Configuracion() {
  const ajustes = useAjustes();
  const { reportes } = useReportes();
  const avisos = useAvisos();
  const confirmar = useConfirmar();
  const archivo = useRef<HTMLInputElement>(null);
  const [ocupado, setOcupado] = useState<"exportar" | "importar" | null>(null);
  const [espacio, setEspacio] = useState<number | null>(null);

  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then((e) => setEspacio(e.usage ?? null))
      .catch(() => undefined);
  }, [reportes]);

  const exportar = async () => {
    setOcupado("exportar");
    try {
      descargarBlob(await exportarRespaldo(), `respaldo-report-system-${hoyISO()}.json`);
      avisos.exito("Respaldo descargado");
    } catch {
      avisos.error("No se pudo crear el respaldo.");
    } finally {
      setOcupado(null);
    }
  };

  const importar = async (f: File) => {
    setOcupado("importar");
    try {
      const n = await importarRespaldo(await f.text());
      avisos.exito(`${plural(n, "reporte importado", "reportes importados")}`);
    } catch (e) {
      avisos.error(e instanceof Error ? e.message : "No se pudo importar el respaldo.");
    } finally {
      setOcupado(null);
    }
  };

  const borrar = async () => {
    const ok = await confirmar({
      titulo: "¿Borrar todos los reportes?",
      mensaje: `Se eliminarán ${plural(reportes.length, "reporte")} y todas sus evidencias de este equipo. Te recomendamos exportar un respaldo antes.`,
      confirmar: "Borrar todo",
      peligro: true,
    });
    if (!ok) return;
    await borrarTodo();
    avisos.exito("Se borraron todos los reportes");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Encabezado titulo="Configuración" descripcion="Preferencias de la aplicación y respaldo de tus datos." />
      <div className="space-y-6">
        <Seccion titulo="Valores predeterminados" descripcion="Se usan al crear un reporte nuevo.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Tutor" ayuda={`Original: ${TUTOR_PREDETERMINADO}`}>
              {(id) => <Input id={id} value={ajustes.tutor} onChange={(e) => actualizarAjustes({ tutor: e.target.value })} />}
            </Campo>
            <Campo etiqueta="Título del reporte" ayuda={`Original: ${TITULO_PREDETERMINADO}`}>
              {(id) => <Input id={id} value={ajustes.titulo} onChange={(e) => actualizarAjustes({ titulo: e.target.value })} />}
            </Campo>
          </div>
        </Seccion>

        <Seccion titulo="Apariencia">
          <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Tema">
            {TEMAS.map(({ valor, etiqueta, icono: Icono }) => (
              <button
                key={valor}
                role="radio"
                aria-checked={ajustes.tema === valor}
                onClick={() => actualizarAjustes({ tema: valor })}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition",
                  ajustes.tema === valor ? "border-brand bg-brand-soft text-ink ring-4 ring-brand/10" : "border-border text-ink-2 hover:bg-surface-2",
                )}
              >
                <Icono className="size-5" aria-hidden />
                {etiqueta}
              </button>
            ))}
          </div>
        </Seccion>

        <Seccion
          titulo="Datos y respaldo"
          descripcion="Los reportes se guardan en este equipo. Exporta un respaldo para no perderlos o para pasarlos a otra computadora."
        >
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-surface-2 p-4">
            <HardDrive className="size-5 text-ink-3" aria-hidden />
            <p className="text-sm text-ink-2">
              <span className="font-medium text-ink">{plural(reportes.length, "reporte guardado", "reportes guardados")}</span>
              {espacio !== null && <> · {formatoBytes(espacio)} en uso</>}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              icono={<DatabaseBackup className="size-4" aria-hidden />}
              onClick={() => void exportar()}
              cargando={ocupado === "exportar"}
              disabled={reportes.length === 0}
            >
              Exportar respaldo
            </Button>
            <Button icono={<Upload className="size-4" aria-hidden />} onClick={() => archivo.current?.click()} cargando={ocupado === "importar"}>
              Importar respaldo
            </Button>
            <input
              ref={archivo}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void importar(f);
              }}
            />
            <Button
              variante="fantasma"
              className="text-red-600 hover:bg-red-50 hover:text-red-700 sm:ml-auto dark:text-red-400 dark:hover:bg-red-500/10"
              icono={<Trash2 className="size-4" aria-hidden />}
              onClick={() => void borrar()}
              disabled={reportes.length === 0}
            >
              Borrar todo
            </Button>
          </div>
        </Seccion>

        <Seccion titulo="Acerca de">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5 rounded-xl bg-white px-5 py-3 ring-1 ring-border">
              <img src={logoIzquierda} alt="Logo ITR" className="h-12 w-12 object-contain" />
              <img src={logoDerecha} alt="Logo UPJR" className="h-9 w-20 object-contain" />
            </div>
            <div className="text-sm text-ink-2">
              <p className="font-semibold text-ink">Report System 2.0</p>
              <p>Generación y consulta de reportes del Plan de Acción Tutorial.</p>
            </div>
          </div>
        </Seccion>
      </div>
    </div>
  );
}
