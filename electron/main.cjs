const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

// `npm run electron:dev` carga el servidor de Vite (recarga en caliente)
const MODO_DEV = process.argv.includes("--dev") && !app.isPackaged;
const URL_DEV = "http://localhost:5173";

// Una sola instancia: si se abre otra vez, se enfoca la ventana existente
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

function crearVentana() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 380,
    minHeight: 600,
    show: false,
    backgroundColor: "#0f172a",
    autoHideMenuBar: true,
    title: "Report System",
    icon: path.join(__dirname, "../public/icon.jpg"),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      spellcheck: true,
    },
  });

  win.once("ready-to-show", () => win.show());

  // Enlaces externos se abren en el navegador, nunca dentro de la app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (evento, url) => {
    const permitido = MODO_DEV ? url.startsWith(URL_DEV) : url.startsWith("file://");
    if (!permitido) evento.preventDefault();
  });

  if (MODO_DEV) {
    win.loadURL(URL_DEV);
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }
  return win;
}

app.on("second-instance", () => {
  const [win] = BrowserWindow.getAllWindows();
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

app.whenReady().then(() => {
  crearVentana();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) crearVentana();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
