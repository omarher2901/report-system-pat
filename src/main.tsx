import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { iniciarTema } from "./lib/ajustes";

iniciarTema();

// Pide al navegador que no borre los datos guardados (no aplica en Electron)
navigator.storage?.persist?.().catch(() => undefined);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
