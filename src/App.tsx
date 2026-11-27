import { lazy, Suspense } from "react";
import { createHashRouter, RouterProvider } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AppLayout } from "./components/layout/AppLayout";
import { AvisosProvider } from "./components/ui/Avisos";
import { ConfirmarProvider } from "./components/ui/Confirmar";
import { Cargando } from "./components/ui/Cargando";
import { ErrorRuta } from "./components/ErrorRuta";
import Inicio from "./pages/Inicio";
import Reportes from "./pages/Reportes";
import NoEncontrado from "./pages/NoEncontrado";

const EditorReporte = lazy(() => import("./pages/EditorReporte"));
const DetalleReporte = lazy(() => import("./pages/DetalleReporte"));
const Configuracion = lazy(() => import("./pages/Configuracion"));

const conCarga = (el: React.ReactNode) => <Suspense fallback={<Cargando />}>{el}</Suspense>;

// HashRouter: necesario porque Electron carga la app con file://
const router = createHashRouter([
  {
    element: <AppLayout />,
    // Si falla el layout completo
    errorElement: <ErrorRuta />,
    children: [
      {
        // Si falla una página, el error se muestra dentro del layout (con el menú visible)
        errorElement: <ErrorRuta />,
        children: [
          { index: true, element: <Inicio /> },
          { path: "reportes", element: <Reportes /> },
          { path: "reportes/nuevo", element: conCarga(<EditorReporte />) },
          { path: "reportes/:id", element: conCarga(<DetalleReporte />) },
          { path: "reportes/:id/editar", element: conCarga(<EditorReporte />) },
          { path: "configuracion", element: conCarga(<Configuracion />) },
          // Compatibilidad con la ruta de la versión 1
          { path: "nuevo-reporte", element: conCarga(<EditorReporte />) },
          { path: "*", element: <NoEncontrado /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AvisosProvider>
        <ConfirmarProvider>
          <RouterProvider router={router} />
        </ConfirmarProvider>
      </AvisosProvider>
    </MotionConfig>
  );
}