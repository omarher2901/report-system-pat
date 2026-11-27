/** Descarga un Blob como archivo (navegador y Electron). */
export function descargarBlob(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Se libera después para no cortar la descarga
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
