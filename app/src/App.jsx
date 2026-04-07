import AppRouter from "./router/AppRouter";
import { PantallasAdminProvider } from "./features/PanelAdministrador/context/PantallasAdminContext";
import { useApiHealthCheck } from "./shared/hooks/useApiHealthCheck";
import ApiStatusBanner from "./shared/components/ApiStatusBanner/ApiStatusBanner";

function AppContent() {
  const { isOnline, isChecking, error, checkConnection } = useApiHealthCheck();

  return (
    <>
      <ApiStatusBanner
        isOnline={isOnline}
        isChecking={isChecking}
        error={error}
        onRetry={checkConnection}
        message="Servidor no disponible"
      />
      <AppRouter />
    </>
  );
}

function App() {
  return (
    <PantallasAdminProvider>
      <AppContent />
    </PantallasAdminProvider>
  );
}

export default App;