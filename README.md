# Report System 2.0

Aplicación de escritorio (Electron) y web para **generar, guardar y consultar reportes de tutoría** del Plan de Acción Tutorial (PAT).

![Inicio](docs/capturas/inicio.png)

## Qué hay de nuevo respecto a la versión 1

| | Versión 1 | Versión 2 |
|---|---|---|
| Guardado | No guardaba nada, solo exportaba el PDF | Cada reporte se guarda en el equipo |
| Consultas | — | Búsqueda, filtros por grupo y estado, orden, ver, editar, duplicar, eliminar y volver a descargar el PDF |
| PDF | Plantilla oficial | **Idéntico** (misma plantilla, mismo contenido; comprobado píxel por píxel) |
| Evidencias | Adjuntar reemplazaba las pegadas; no se podían quitar | Adjuntar, arrastrar, pegar (Ctrl+V), quitar, reordenar y ver en grande |
| Imágenes | WebP y otros formatos rompían el PDF; fotos sin comprimir | Se convierten a JPEG y se reducen a 2000 px como máximo |
| Diseño | Solo escritorio | Responsivo (celular, tableta y escritorio), modo oscuro |
| Navegación | No había forma de volver al inicio | Barra lateral en escritorio y barra inferior en celular |
| Seguridad de datos | — | Aviso de cambios sin guardar, respaldo e importación en JSON |
| Calidad | Sin pruebas, lint con errores | Pruebas automáticas, lint limpio, TypeScript estricto |

## Requisitos

- Node.js 20 o superior

## Comandos

```bash
npm install            # instalar dependencias
npm run dev            # versión web en http://localhost:5173
npm run electron:dev   # app de escritorio usando el servidor de desarrollo (ejecuta antes npm run dev)
npm run build          # compilar la versión web en dist/
npm run electron       # abrir la app de escritorio con lo compilado en dist/
npm run electron:build # generar el instalador de Windows en release/
npm test               # pruebas automáticas
npm run lint           # revisión de código
```

## Dónde se guardan los datos

Los reportes y sus imágenes se guardan en **IndexedDB**, la base de datos local del navegador:

- **Escritorio (Electron):** en la carpeta de datos de la aplicación del usuario (en Windows, dentro de `%APPDATA%`). Se conservan aunque se actualice la app.
- **Web:** en el navegador del dispositivo.

Los datos no salen del equipo. Para pasarlos a otra computadora o tener una copia de seguridad, usa **Configuración → Exportar respaldo** y luego **Importar respaldo** en el otro equipo.

## Estructura

```
src/
  types/reporte.ts           Tipos del dominio (Reporte, Actividad, formulario, PDF)
  data/                      Plantilla de actividades, grupos y valores predeterminados (estándar)
  lib/
    db.ts                    Conexión a IndexedDB
    repositorio.ts           Guardar, listar, duplicar, eliminar, respaldo
    reporte.ts               Reglas del reporte (completo/incompleto, búsqueda, conversión)
    imagenes.ts              Conversión y compresión de evidencias
    ajustes.ts               Preferencias (tutor, título, tema)
  hooks/
    reporteReducer.ts        Estado del formulario (useReducer)
    useEditorReporte.ts      Editor: carga, imágenes, guardado, cambios sin guardar
    useReportes.ts           Lista de reportes en vivo
  services/                  Generación del PDF (se carga solo cuando se usa)
  components/
    pdf/ReportTemplate.tsx   Plantilla oficial del PDF (sin cambios respecto a la v1)
    reporte/                 Vista previa, selector de actividades, evidencias
    layout/                  Barra lateral, barra inferior, encabezados
    ui/                      Botones, campos, modales, avisos, menús
  pages/                     Inicio, Consultas, Editor, Detalle, Configuración
electron/main.cjs            Proceso principal de Electron
```

## Notas sobre el estándar del reporte

- La plantilla del PDF (`src/components/pdf/ReportTemplate.tsx`), las 23 actividades y los valores de los grupos se conservan tal cual.
- Única corrección: la opción **8vo A IMT** guardaba por error el valor `8to Cuatrimestre ITR`; ahora guarda `8to Cuatrimestre IMT`.
- Los valores `7to` y `8to` se dejaron como estaban en la versión 1 porque así aparecen en los reportes ya emitidos. Si se quieren cambiar a `7mo` y `8vo`, se editan en `src/data/grupos.ts`.

## Capturas

| Editor | Modo oscuro |
|---|---|
| ![Editor](docs/capturas/editor.png) | ![Editor oscuro](docs/capturas/editor-oscuro.png) |

![Consultas](docs/capturas/consultas.png)

![Celular](docs/capturas/movil.png)
