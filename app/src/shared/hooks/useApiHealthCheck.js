import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { screensApi } from '../api/apiService';
import { authApi } from '../api/apiService';

const PUBLIC_ROUTES = ['/login', '/'];

export function useApiHealthCheck() {
  const location = useLocation();

  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState(null);

  const isPublicRoute = PUBLIC_ROUTES.includes(location.pathname);

  const checkConnection = useCallback(async () => {
    const token = authApi.getToken();

    if (!token || isPublicRoute) {
      setIsOnline(true);
      setError(null);
      return;
    }

    try {
      setIsChecking(true);
      setError(null);

      await screensApi.list();

      setIsOnline(true);
    } catch (err) {
      setIsOnline(false);
      setError(err);
      console.error('API Health Check failed:', err);
    } finally {
      setIsChecking(false);
    }
  }, [isPublicRoute]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return {
    isOnline,
    isChecking,
    error,
    checkConnection,
  };
}