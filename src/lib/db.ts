/**
 * Envoltorio mínimo de IndexedDB.
 * IndexedDB funciona igual en Electron (se guarda en la carpeta de datos de la app)
 * y en cualquier navegador, por eso se eligió como almacenamiento local.
 */
const DB_NOMBRE = "report-system";
const DB_VERSION = 1;

export const STORE_REPORTES = "reportes";
export const STORE_EVIDENCIAS = "evidencias";

let conexion: Promise<IDBDatabase> | null = null;

export function abrirDB(): Promise<IDBDatabase> {
  if (!conexion) {
    conexion = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NOMBRE, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_REPORTES)) {
          db.createObjectStore(STORE_REPORTES, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_EVIDENCIAS)) {
          const s = db.createObjectStore(STORE_EVIDENCIAS, { keyPath: "id" });
          s.createIndex("reporteId", "reporteId", { unique: false });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          conexion = null;
        };
        resolve(db);
      };
      req.onerror = () => reject(req.error ?? new Error("No se pudo abrir la base de datos"));
      req.onblocked = () => reject(new Error("La base de datos está bloqueada por otra ventana"));
    });
    conexion.catch(() => {
      conexion = null;
    });
  }
  return conexion;
}

/** Cierra la conexión (útil en pruebas). */
export async function cerrarDB(): Promise<void> {
  if (conexion) {
    const db = await conexion.catch(() => null);
    db?.close();
    conexion = null;
  }
}

export function promesa<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function finTransaccion(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Transacción cancelada"));
  });
}
