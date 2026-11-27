import { useSyncExternalStore } from "react";
import { TITULO_PREDETERMINADO, TUTOR_PREDETERMINADO } from "../data/defaults";

export type Tema = "sistema" | "claro" | "oscuro";

export interface Ajustes {
  tutor: string;
  titulo: string;
  tema: Tema;
}

const CLAVE = "report-system:ajustes";
const PREDETERMINADOS: Ajustes = {
  tutor: TUTOR_PREDETERMINADO,
  titulo: TITULO_PREDETERMINADO,
  tema: "sistema",
};

function leer(): Ajustes {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) return { ...PREDETERMINADOS, ...(JSON.parse(crudo) as Partial<Ajustes>) };
  } catch {
    // almacenamiento no disponible: se usan los predeterminados
  }
  return PREDETERMINADOS;
}

let actual = leer();
const escuchas = new Set<() => void>();

export function obtenerAjustes(): Ajustes {
  return actual;
}

export function actualizarAjustes(cambios: Partial<Ajustes>): void {
  actual = { ...actual, ...cambios };
  try {
    localStorage.setItem(CLAVE, JSON.stringify(actual));
  } catch {
    // se mantiene en memoria
  }
  for (const e of escuchas) e();
}

function suscribir(e: () => void) {
  escuchas.add(e);
  return () => escuchas.delete(e);
}

export function useAjustes(): Ajustes {
  return useSyncExternalStore(suscribir, obtenerAjustes, obtenerAjustes);
}

// ---------- Tema ----------

const consultaOscuro = typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

export function aplicarTema(tema: Tema = actual.tema): void {
  const oscuro = tema === "oscuro" || (tema === "sistema" && !!consultaOscuro?.matches);
  document.documentElement.classList.toggle("dark", oscuro);
  document.documentElement.style.colorScheme = oscuro ? "dark" : "light";
}

export function iniciarTema(): void {
  aplicarTema();
  suscribir(() => aplicarTema());
  consultaOscuro?.addEventListener("change", () => aplicarTema());
}
