import { useEffect } from "react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { AlertTriangle, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "./ui/Button";

const CLAVE = "report-system:ultima-recarga";
const ESPERA_MS = 10_000;

/** ¿El error es porque el navegador pidió un archivo de una versión anterior? */
function esVersionAnterior(error: unknown): boolean {
  const mensaje = error instanceof Error ? error.message : String(error);
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk|Unable to preload CSS/i.test(
    mensaje,
  );
}

/** Recarga una sola vez; si vuelve a fallar en menos de 10 s, no insiste (evita un ciclo). */
function intentarRecarga(): boolean {
  try {
    const ultima = Number(sessionStorage.getItem(CLAVE) ?? 0);
    if (Date.now() - ultima < ESPERA_MS) return false;
    sessionStorage.setItem(CLAVE, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

export function ErrorRuta() {
  const error = useRouteError();
  const versionAnterior = esVersionAnterior(error);

  useEffect(() => {
    if (versionAnterior) intentarRecarga();
  }, [versionAnterior]);

  const detalle = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : String(error);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 text-center shadow-xs sm:p-8">
        <div
          className={
            versionAnterior
              ? "mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand"
              : "mx-auto grid size-14 place-items-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
          }
        >
          {versionAnterior ? <Sparkles className="size-6" /> : <AlertTriangle className="size-6" />}
        </div>

        <h1 className="mt-4 text-xl font-semibold text-ink">
          {versionAnterior ? "Hay una versión nueva" : "Algo salió mal"}
        </h1>
        <p className="mt-2 text-sm text-ink-2">
          {versionAnterior
            ? "La aplicación se actualizó. Recarga la página para usar la versión más reciente. Tus reportes no se pierden."
            : "Ocurrió un error inesperado. Tus reportes guardados no se pierden."}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button variante="primario" icono={<RefreshCw className="size-4" aria-hidden />} onClick={() => window.location.reload()}>
            Recargar
          </Button>
          <Link to="/" reloadDocument>
            <Button className="w-full">Ir al inicio</Button>
          </Link>
        </div>

        {!versionAnterior && (
          <details className="mt-6 text-left">
            <summary className="cursor-pointer text-xs text-ink-3">Detalles técnicos</summary>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-surface-2 p-3 text-xs whitespace-pre-wrap text-ink-2">{detalle}</pre>
          </details>
        )}
      </div>
    </div>
  );
}