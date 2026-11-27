import { useState } from "react";
import { NavLink, Outlet, useLocation, useMatch } from "react-router-dom";
import { motion } from "framer-motion";
import { FilePlus2, FolderSearch, LayoutDashboard, Settings, type LucideIcon } from "lucide-react";
import logo from "../../assets/logo.jpg";
import { cn } from "../ui/cn";
import { SelectorTema } from "./SelectorTema";

interface ItemNav {
  a: string;
  etiqueta: string;
  corta: string;
  icono: LucideIcon;
  fin?: boolean;
}

const NAV: ItemNav[] = [
  { a: "/", etiqueta: "Inicio", corta: "Inicio", icono: LayoutDashboard, fin: true },
  { a: "/reportes", etiqueta: "Consultas", corta: "Reportes", icono: FolderSearch, fin: true },
  { a: "/reportes/nuevo", etiqueta: "Nuevo reporte", corta: "Nuevo", icono: FilePlus2 },
  { a: "/configuracion", etiqueta: "Configuración", corta: "Ajustes", icono: Settings },
];

function Marca({ compacta }: { compacta?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src={logo} alt="" className={cn("rounded-xl object-cover ring-1 ring-white/10", compacta ? "size-8" : "size-10")} />
      <div className="leading-tight">
        <p className={cn("font-semibold tracking-tight", compacta ? "text-[15px]" : "text-lg")}>Report System</p>
        {!compacta && <p className="text-xs text-slate-400">Gestión de tutorías</p>}
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-linear-to-b from-slate-900 via-slate-900 to-slate-800 px-4 py-6 text-white lg:flex">
      <div className="px-2">
        <Marca />
      </div>
      <nav className="mt-10 flex flex-col gap-1" aria-label="Principal">
        {NAV.map(({ a, etiqueta, icono: Icono, fin }) => (
          <NavLink
            key={a}
            to={a}
            end={fin}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isActive ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="nav-activo"
                    className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-linear-to-b from-blue-400 to-indigo-400"
                  />
                )}
                <Icono className="size-[18px]" aria-hidden />
                {etiqueta}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-3 px-1">
        <SelectorTema />
        <p className="px-2 text-xs text-slate-500">Versión 2.0 · Datos guardados en este equipo</p>
      </div>
    </aside>
  );
}

function BarraSuperior() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-slate-900/95 px-4 pt-[env(safe-area-inset-top)] text-white backdrop-blur lg:hidden">
      <div className="flex h-14 items-center">
        <Marca compacta />
      </div>
      <SelectorTema compacto />
    </header>
  );
}

function NavInferior() {
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4">
        {NAV.map(({ a, corta, icono: Icono, fin }) => (
          <NavLink
            key={a}
            to={a}
            end={fin}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition",
                isActive ? "text-brand" : "text-ink-3 hover:text-ink",
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn("grid h-7 w-12 place-items-center rounded-full transition", isActive && "bg-brand-soft")}>
                  <Icono className="size-5" aria-hidden />
                </span>
                {corta}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export function AppLayout() {
  const location = useLocation();
  const enNuevo = useMatch("/reportes/nuevo");
  const enEditar = useMatch("/reportes/:id/editar");
  const enLegado = useMatch("/nuevo-reporte");
  // En el editor la barra inferior se cambia por la barra de acciones del reporte
  const enEditor = !!(enNuevo || enEditar || enLegado);
  // Al guardar un reporte nuevo la URL cambia a /editar con state.conservar:
  // en ese caso se mantiene la clave para que el editor no se vuelva a montar.
  const conservar = (location.state as { conservar?: boolean } | null)?.conservar === true;
  const [vista, setVista] = useState({ ruta: location.pathname, clave: 0 });
  if (vista.ruta !== location.pathname) {
    setVista({ ruta: location.pathname, clave: conservar ? vista.clave : vista.clave + 1 });
  }
  const clave = vista.clave;

  return (
    <div className="min-h-dvh">
      <Sidebar />
      <BarraSuperior />
      <main className={cn("lg:pl-64", enEditor ? "pb-28 lg:pb-0" : "pb-24 lg:pb-0")}>
        {/* Solo animación de entrada: la página anterior se retira al instante */}
        <motion.div
          key={clave}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10"
        >
          <Outlet />
        </motion.div>
      </main>
      {!enEditor && <NavInferior />}
    </div>
  );
}
