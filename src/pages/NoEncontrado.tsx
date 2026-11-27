import { Link } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import { Vacio } from "../components/ui/Vacio";
import { Button } from "../components/ui/Button";

export default function NoEncontrado({ mensaje = "La página que buscas no existe." }: { mensaje?: string }) {
  return (
    <div className="mx-auto max-w-lg py-10">
      <Vacio
        icono={<FileQuestion className="size-6" />}
        titulo="No encontrado"
        descripcion={mensaje}
        accion={
          <Link to="/reportes">
            <Button variante="primario">Ir a consultas</Button>
          </Link>
        }
      />
    </div>
  );
}
