import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import { ThemeProvider } from "@/components/theme-provider";
import Dashboard from "./pages/Dashboard";
import Miembros from "./pages/Miembros";
import Reservas from "./pages/Reservas";
import ReservasNueva from "./pages/ReservasNueva";
import Eventos from "./pages/Eventos";
import Equipamiento from "./pages/Equipamiento";
import Configuracion from "./pages/Configuracion";
import Espacios from "./pages/Espacios";
import Documentacion from "./pages/Documentacion";
import EspacioDetalle from "./pages/EspacioDetalle";
import Finanzas from "./pages/Finanzas";
import Pedidos from "./pages/Pedidos";
import Login from "./pages/Login";
import Privacidad from "./pages/Privacidad";
import NotFound from "./pages/NotFound";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import UserDashboard from "./pages/user/UserDashboard";
import UserReservas from "./pages/user/UserReservas";
import UserPagos from "./pages/user/UserPagos";
import UserPedidos from "./pages/user/UserPedidos";
import UserVault from "./pages/user/UserVault";
import UserPerfil from "./pages/user/UserPerfil";
import StudioKiosk from "./pages/StudioKiosk";
import KioskPreview from "./pages/KioskPreview";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/privacidad" element={<Privacidad />} />
            {/* Standalone Routes (No Sidebars) */}
            <Route path="/kiosk" element={<StudioKiosk />} />
            <Route path="/kiosk-preview" element={<KioskPreview />} />

            {/* <Route element={<ProtectedRoute />}> */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/miembros" element={<Miembros />} />
              <Route path="/espacios" element={<Espacios />} />
              <Route path="/espacios/:id" element={<EspacioDetalle />} />
              <Route path="/reservas" element={<Reservas />} />
              <Route path="/reservas/nueva" element={<ReservasNueva />} />
              <Route path="/eventos" element={<Eventos />} />
              <Route path="/equipamiento" element={<Equipamiento />} />
              <Route path="/finanzas" element={<Finanzas />} />
              <Route path="/pedidos" element={<Pedidos />} />
              <Route path="/documentacion" element={<Documentacion />} />
               <Route path="/configuracion" element={<Configuracion />} />
              
              {/* Artist Portal Routes */}
              <Route path="/user/dashboard" element={<UserDashboard />} />
              <Route path="/user/reservas" element={<UserReservas />} />
              <Route path="/user/pagos" element={<UserPagos />} />
              <Route path="/user/pedidos" element={<UserPedidos />} />
              <Route path="/user/vault" element={<UserVault />} />
              <Route path="/user/perfil" element={<UserPerfil />} />
            </Route>
            {/* </Route> */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
