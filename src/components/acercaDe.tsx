import { Check, Code2, Mail, ShieldCheck } from "lucide-react";
import logoApp from "../assets/logo.jpg";
import logoIzquierda from "../assets/ITR_png.png";
import logoDerecha from "../assets/upjr.png";
import { ACERCA_DE, FUNCIONES, TECNOLOGIAS } from "../data/acercaDe";
import { Card } from "./ui/Card";

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function AcercaDe() {
  const a = ACERCA_DE;

  return (
    <Card className="overflow-hidden">
      {/* Cabecera */}
      <div className="relative overflow-hidden bg-linear-to-br from-slate-900 via-slate-800 to-indigo-950 px-5 py-6 text-white sm:px-6">
        <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-indigo-500/25 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <img src={logoApp} alt="" className="size-16 rounded-2xl object-cover shadow-lg ring-1 ring-white/15" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight">{a.nombre}</h2>
              {a.version && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-blue-100 ring-1 ring-white/15">
                  v{a.version}
                </span>
              )}
            </div>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-300">{a.descripcion}</p>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {/* Institución */}
        {(a.institucion || a.programa) && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex shrink-0 items-center justify-center gap-5 rounded-xl bg-white px-5 py-3 ring-1 ring-border">
              <img src={logoIzquierda} alt="Logo ITR" className="h-12 w-12 object-contain" />
              <img src={logoDerecha} alt="Logo UPJR" className="h-9 w-20 object-contain" />
            </div>
            <div className="min-w-0 text-sm">
              {a.institucion && <p className="font-semibold text-ink">{a.institucion}</p>}
              {a.programa && <p className="text-ink-2">{a.programa}</p>}
            </div>
          </div>
        )}

        {/* Funciones */}
        <div>
          <h3 className="mb-3 text-xs font-semibold tracking-wide text-ink-3 uppercase">Qué hace</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {FUNCIONES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-ink-2">
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Privacidad */}
        <div className="flex gap-3 rounded-xl bg-surface-2 p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
          <p className="text-sm text-ink-2">
            <span className="font-medium text-ink">Tus datos se quedan en este equipo.</span> Los reportes y las evidencias no se envían a
            ningún servidor. Usa “Exportar respaldo” para conservar una copia.
          </p>
        </div>

        {/* Desarrollador */}
        {a.desarrollador && (
          <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span
                className="grid size-11 shrink-0 place-items-center rounded-full bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-semibold text-white"
                aria-hidden
              >
                {iniciales(a.desarrollador)}
              </span>
              <div className="min-w-0">
                <p className="text-xs text-ink-3">{a.rol || "Desarrollado por"}</p>
                <p className="truncate font-semibold text-ink">{a.desarrollador}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {a.correo && (
                <a
                  href={`mailto:${a.correo}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-ink transition hover:bg-surface-2"
                >
                  <Mail className="size-4" aria-hidden />
                  Contacto
                </a>
              )}
              {a.enlace && (
                <a
                  href={a.enlace}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-ink transition hover:bg-surface-2"
                >
                  <Code2 className="size-4" aria-hidden />
                  {a.textoEnlace || "Ver proyecto"}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Tecnologías y créditos */}
        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-1.5" aria-label="Tecnologías">
            {TECNOLOGIAS.map((t) => (
              <li key={t} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs font-medium text-ink-2 ring-1 ring-border">
                {t}
              </li>
            ))}
          </ul>
          <p className="text-xs text-ink-3">
            © {a.anio} {a.desarrollador || a.nombre}
          </p>
        </div>
      </div>
    </Card>
  );
}