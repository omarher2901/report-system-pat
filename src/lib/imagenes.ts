/**
 * Prepara una imagen para guardarse y para el PDF:
 * - El PDF solo admite JPEG y PNG: cualquier otro formato (WebP, GIF, etc.) se convierte.
 * - Las imágenes muy grandes se reducen para que el PDF no pese decenas de MB.
 */
const LADO_MAXIMO = 2000;
const TAMANO_SIN_PROCESAR = 1024 * 1024; // 1 MB
const CALIDAD = 0.88;

async function decodificar(archivo: Blob): Promise<CanvasImageSource & { width: number; height: number }> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(archivo);
  }
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepararImagen(archivo: Blob): Promise<Blob> {
  const fuente = await decodificar(archivo).catch(() => {
    throw new Error("No se pudo leer la imagen. Usa formato JPG o PNG.");
  });
  const { width, height } = fuente;
  const escala = Math.min(1, LADO_MAXIMO / Math.max(width, height));
  const compatible = archivo.type === "image/jpeg" || archivo.type === "image/png";

  if (compatible && escala === 1 && archivo.size <= TAMANO_SIN_PROCESAR) {
    if ("close" in fuente && typeof fuente.close === "function") fuente.close();
    return archivo;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * escala);
  canvas.height = Math.round(height * escala);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la imagen");
  // Fondo blanco para imágenes con transparencia (JPEG no la admite)
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(fuente, 0, 0, canvas.width, canvas.height);
  if ("close" in fuente && typeof fuente.close === "function") fuente.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo procesar la imagen"))),
      "image/jpeg",
      CALIDAD,
    );
  });
}

export function esImagen(archivo: { type: string }): boolean {
  return archivo.type.startsWith("image/");
}
