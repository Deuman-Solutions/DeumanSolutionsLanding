import { RouterProvider, createBrowserRouter } from "react-router";
import { DeumanLayout } from "../landing/layout/DeumanLayout";
import { Home } from "../landing/pages/Home/Home";

// Home se carga de inmediato (es la página de entrada); Servicios y Portafolio
// se descargan solo cuando el usuario navega a ellas.
const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <DeumanLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "service",
        lazy: async () => {
          const { Service } = await import("../landing/pages/service/Service");
          return { Component: Service };
        },
      },
      {
        path: "portafolio",
        lazy: async () => {
          const { Portafolio } = await import("../landing/pages/portafolio/Portafolio");
          return { Component: Portafolio };
        },
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={appRouter} />;
}
