import { Navigate, Route, Routes } from "react-router-dom";

import KioskoPage from "../pages/KioskoPage";
import TurnosPage from "../pages/TurnosPage";
import EnfermeriaPage from "../pages/EnfermeriaPage";
import EnfermeriaTriajePage from "../pages/EnfermeriaTriajePage";
import EnfermeriaMedicoPage from "../pages/EnfermeriaMedicoPage";
import ErrorPage from "../pages/ErrorPage";

import LoginPage from "../pages/LoginPage";
import AdminPantallasPage from "../pages/AdminPantallasPage";
import AdminEditPantallaPage from "../pages/AdminEditPantallaPage";
import AdminPerfilPage from "../pages/AdminPerfilPage";
import AdminSyncPage from "../pages/AdminSyncPage";

import LayoutAdmin from "../components/LayoutAdmin";

import TurnosEnfermeria from "../features/sala-espera/components/turnos/TurnoEnfermeria"
import TurnosMedico from "../features/sala-espera/components/turnos/TurnosMedico"

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/turnero" replace />} />
      
      <Route path="/login" element={<LoginPage />} />
      
      <Route path="/admin" element={<Navigate to="/admin/pantallas" replace />} />
      
      <Route path="/admin" element={<LayoutAdmin />}>
        <Route path="pantallas" element={<AdminPantallasPage />} />
        <Route path="pantallas/:id" element={<AdminEditPantallaPage />} />
        <Route path="perfil" element={<AdminPerfilPage />} />
        <Route path="sincronizacion" element={<AdminSyncPage />} />
      </Route>
      
      <Route path="/turnero" element={<KioskoPage />} />
      <Route path="/turnero/:area" element={<KioskoPage />} />
      
      <Route path="/enfermeria" element={<EnfermeriaPage />} />
      <Route path="/enfermeria/triaje" element={<EnfermeriaTriajePage />} />
      <Route path="/enfermeria/medico" element={<EnfermeriaMedicoPage />} />
      
      <Route path="/turnos" element={<TurnosPage area="triaje" />} />
      <Route path="/turnos/:area" element={<TurnosPage />} />
      
      <Route path="/turnos-medico" element={<TurnosMedico />} />
      <Route path="/turnos-enfermero" element={<TurnosEnfermeria />} />
      
      <Route path="*" element={<ErrorPage />} />
    </Routes>
  );
}

export default AppRouter;
