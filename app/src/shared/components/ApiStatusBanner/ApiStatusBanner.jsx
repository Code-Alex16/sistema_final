import { AlertTriangle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import './ApiStatusBanner.css';

export default function ApiStatusBanner({ 
  isOnline, 
  isChecking, 
  onRetry, 
  message = 'Servidor no disponible' 
}) {
  if (isOnline === null || isOnline === true) {
    return null;
  }

  return (
    <div className={`api-status-banner ${isOnline ? 'online' : 'offline'}`}>
      <div className="api-status-banner__content">
        <WifiOff size={18} className="api-status-banner__icon" />
        <span className="api-status-banner__message">{message}</span>
        <button 
          className="api-status-banner__retry"
          onClick={onRetry}
          disabled={isChecking}
        >
          {isChecking ? (
            <>
              <RefreshCw size={14} className="api-status-banner__spinner" />
              Verificando...
            </>
          ) : (
            <>
              <RefreshCw size={14} />
              Reintentar
            </>
          )}
        </button>
      </div>
    </div>
  );
}
