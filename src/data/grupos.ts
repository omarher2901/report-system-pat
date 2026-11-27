export interface OpcionGrupo {
  /** Valor que se guarda y se imprime en el PDF */
  value: string;
  /** Texto visible en el selector */
  label: string;
}

/**
 * Grupos disponibles. Los valores se conservan idénticos a la versión 1
 * porque forman parte del estándar del reporte.
 * Corrección: "8vo A IMT" guardaba por error el valor de ITR.
 */
export const GRUPOS: OpcionGrupo[] = [
  { value: "1er Cuatrimestre ITR", label: "1ro A ITR" },
  { value: "1er Cuatrimestre IMT", label: "1ro A IMT" },
  { value: "2do Cuatrimestre ITR", label: "2do A ITR" },
  { value: "2do Cuatrimestre IMT", label: "2do A IMT" },
  { value: "3er Cuatrimestre ITR", label: "3ro A ITR" },
  { value: "3er Cuatrimestre IMT", label: "3ro A IMT" },
  { value: "4to Cuatrimestre ITR", label: "4to A ITR" },
  { value: "4to Cuatrimestre IMT", label: "4to A IMT" },
  { value: "5to Cuatrimestre ITR", label: "5to A ITR" },
  { value: "5to Cuatrimestre IMT", label: "5to A IMT" },
  { value: "6to Cuatrimestre ITR", label: "6to A ITR" },
  { value: "6to Cuatrimestre IMT", label: "6to A IMT" },
  { value: "7to Cuatrimestre ITR", label: "7to A ITR" },
  { value: "7to Cuatrimestre IMT", label: "7to A IMT" },
  { value: "8to Cuatrimestre ITR", label: "8vo A ITR" },
  { value: "8to Cuatrimestre IMT", label: "8vo A IMT" },
  { value: "9no Cuatrimestre ITR", label: "9no A ITR" },
  { value: "9no Cuatrimestre IMT", label: "9no A IMT" },
];

export function etiquetaGrupo(value: string): string {
  return GRUPOS.find((g) => g.value === value)?.label ?? value;
}
