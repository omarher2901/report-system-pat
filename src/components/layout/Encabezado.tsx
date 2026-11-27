import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface Props {
  titulo: ReactNode;
  descripcion?: ReactNode;
  acciones?: ReactNode;
  volver?: { a: string; etiqueta: string };
  extra?: ReactNode;
}

export function Encabezado({ titulo, descripcion, acciones, volver, extra }: Props) {
  return (
    <header className="mb-6 sm:mb-8">
      {volver && (
        <Link
          to={volver.a}
          className="mb-3 inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-ink-2 transition hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {volver.etiqueta}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{titulo}</h1>
            {extra}
          </div>
          {descripcion && <div className="mt-1.5 text-sm text-ink-2 sm:text-base">{descripcion}</div>}
        </div>
        {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
      </div>
    </header>
  );
}
