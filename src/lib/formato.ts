/** Convierte "YYYY-MM-DD" a Date local (sin desfase por zona horaria). */
export function parseFecha(fecha: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

const fmtCorto = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" });
const fmtLargo = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric" });

export function fechaCorta(fecha: string): string {
  const d = parseFecha(fecha);
  return d ? fmtCorto.format(d) : "Sin fecha";
}

export function fechaLarga(fecha: string): string {
  const d = parseFecha(fecha);
  return d ? fmtLargo.format(d) : "Sin fecha";
}

export function hoyISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

const rtf = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });

/** "hace 5 minutos", "ayer", etc. */
export function tiempoRelativo(iso: string, ahora = Date.now()): string {
  const diff = new Date(iso).getTime() - ahora;
  const seg = Math.round(diff / 1000);
  const abs = Math.abs(seg);
  if (abs < 60) return "justo ahora";
  if (abs < 3600) return rtf.format(Math.round(seg / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(seg / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(seg / 86400), "day");
  return fmtCorto.format(new Date(iso));
}

/** Minúsculas y sin acentos, para búsquedas. */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function formatoBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

export function plural(n: number, singular: string, pluralTxt = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : pluralTxt}`;
}
