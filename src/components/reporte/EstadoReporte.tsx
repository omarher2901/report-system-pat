import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Badge } from "../ui/Badge";

export function EstadoReporte({ completo }: { completo: boolean }) {
  return completo ? (
    <Badge tono="exito" icono={<CheckCircle2 className="size-3.5" aria-hidden />}>
      Completo
    </Badge>
  ) : (
    <Badge tono="aviso" icono={<AlertCircle className="size-3.5" aria-hidden />}>
      Incompleto
    </Badge>
  );
}
