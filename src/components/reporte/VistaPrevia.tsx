import type { CSSProperties, ReactNode } from "react";
import logoIzquierda from "../../assets/ITR_png.png";
import logoDerecha from "../../assets/upjr.png";
import type { ActividadForm } from "../../types/reporte";
import { cn } from "../ui/cn";

/**
 * Vista previa fiel al PDF: mismas secciones, textos, logos y proporciones
 * (medidas en puntos de una hoja A4 de 595pt, escaladas al ancho disponible).
 */
const u = (pt: number) => `${(pt / 5.95).toFixed(3)}cqw`;
const fuente = (pt: number, minPx = 9) => `max(${u(pt)}, ${minPx}px)`;

interface Datos {
  titulo: string;
  tutor: string;
  grupo: string;
  fecha: string;
  actividades: ActividadForm[];
}

function Hoja({ children, aspecto, style }: { children: ReactNode; aspecto?: boolean; style?: CSSProperties }) {
  // El contenedor define la escala (cqw); el contenido interno usa esas unidades.
  return (
    <div
      className="hoja w-full overflow-hidden rounded-md shadow-[0_1px_3px_rgb(0_0_0/0.08),0_8px_24px_-8px_rgb(15_23_42/0.18)] ring-1 ring-black/5"
      style={aspecto ? { aspectRatio: "210 / 297" } : undefined}
    >
      <div className="relative h-full" style={style}>
        {children}
      </div>
    </div>
  );
}

function Portada({ titulo, tutor, grupo, fecha }: Omit<Datos, "actividades">) {
  const filas: [string, string][] = [
    ["Título:", titulo],
    ["Tutor:", tutor],
    ["Grupo:", grupo],
    ["Fecha:", fecha],
  ];
  return (
    <Hoja aspecto style={{ padding: u(50) }}>
      <div className="flex items-center justify-center">
        <img src={logoIzquierda} alt="Logo ITR" style={{ width: u(70), height: u(70), marginRight: u(50) }} className="object-contain" />
        <img src={logoDerecha} alt="Logo UPJR" style={{ width: u(95), height: u(40) }} className="object-contain" />
      </div>
      <div className="flex flex-col items-center" style={{ marginTop: u(70) }}>
        <p className="text-center font-bold" style={{ fontSize: fuente(30, 18) }}>
          REPORTE DE TUTORÍA
        </p>
        <p className="text-center text-gray-500" style={{ fontSize: fuente(13, 11), marginTop: u(6), marginBottom: u(35) }}>
          Plan de Acción Tutorial
        </p>
        <div
          className="w-4/5 border border-gray-300 bg-slate-50"
          style={{ borderRadius: u(6), padding: u(20), fontSize: fuente(12, 10) }}
        >
          {filas.map(([etq, val], i) => (
            <div key={etq} className="flex" style={{ marginBottom: i < filas.length - 1 ? u(12) : 0 }}>
              <span className="shrink-0 font-bold" style={{ width: u(90) }}>
                {etq}
              </span>
              <span className={cn("min-w-0 flex-1 break-words", !val && "text-gray-300")}>{val || "—"}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="absolute inset-x-0 text-center text-gray-500" style={{ bottom: u(20), fontSize: fuente(9, 8) }}>
        Documento generado automáticamente por Report System
      </p>
    </Hoja>
  );
}

function PaginaActividad({ actividad, numero }: { actividad: ActividadForm; numero: number }) {
  return (
    <Hoja style={{ padding: u(30), fontSize: fuente(11, 10) }}>
      <div className="flex items-center justify-between" style={{ marginBottom: u(25) }}>
        <img src={logoIzquierda} alt="" style={{ width: u(40), height: u(40), opacity: 0.35 }} className="object-contain" />
        <img src={logoDerecha} alt="" style={{ width: u(55), height: u(25), opacity: 0.35 }} className="object-contain" />
      </div>
      <div className="border border-slate-300" style={{ borderRadius: u(6) }}>
        <p
          className="bg-blue-600 font-bold text-white"
          style={{ padding: u(8), fontSize: fuente(12, 10), borderTopLeftRadius: u(6), borderTopRightRadius: u(6) }}
        >
          Actividad {numero}
        </p>
        <div style={{ padding: u(12) }}>
          <p className="font-bold" style={{ fontSize: fuente(16, 12), marginBottom: u(14), lineHeight: 1.4 }}>
            {actividad.nombre}
          </p>
          <p className="font-bold" style={{ fontSize: fuente(12, 10), marginBottom: u(5) }}>
            Estado de la actividad
          </p>
          <p className={cn("font-bold", actividad.realizada ? "text-green-600" : "text-red-600")} style={{ marginBottom: u(8) }}>
            {actividad.realizada ? "Realizada" : "No realizada"}
          </p>
          <p className="font-bold" style={{ marginTop: u(10), marginBottom: u(4) }}>
            Observaciones
          </p>
          <div className="border border-gray-200 whitespace-pre-wrap break-words" style={{ padding: u(8), minHeight: u(45), marginBottom: u(10) }}>
            {actividad.observacion}
          </div>
          <p className="font-bold" style={{ marginBottom: u(6) }}>
            Evidencias fotográficas
          </p>
          {actividad.evidencias.length > 0 ? (
            actividad.evidencias.map((e) => (
              <img
                key={e.id}
                src={e.url}
                alt="Evidencia"
                className="w-full border border-gray-300 bg-gray-50 object-contain"
                style={{ height: u(320), borderRadius: u(4), marginBottom: u(14) }}
              />
            ))
          ) : (
            <div
              className="flex items-center justify-center border border-gray-300 text-gray-500"
              style={{ width: u(220), height: u(150), fontSize: fuente(10, 9) }}
            >
              Sin evidencia
            </div>
          )}
        </div>
      </div>
    </Hoja>
  );
}

export function VistaPrevia({ datos, className }: { datos: Datos; className?: string }) {
  const seleccionadas = datos.actividades.filter((a) => a.seleccionada);
  return (
    <div className={cn("space-y-4", className)}>
      <Portada {...datos} />
      {seleccionadas.length === 0 ? (
        <div className="rounded-md border-2 border-dashed border-border p-8 text-center text-sm text-ink-3">
          Aún no has agregado actividades al reporte.
        </div>
      ) : (
        seleccionadas.map((a, i) => <PaginaActividad key={a.id} actividad={a} numero={i + 1} />)
      )}
    </div>
  );
}
