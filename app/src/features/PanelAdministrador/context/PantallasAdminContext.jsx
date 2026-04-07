import { createContext, useContext } from 'react';
import { usePantallasAdminState } from '../hooks/usePantallasAdminState';

const PantallasAdminContext = createContext(null);

export function PantallasAdminProvider({ children }) {
  const value = usePantallasAdminState();

  return (
    <PantallasAdminContext.Provider value={value}>
      {children}
    </PantallasAdminContext.Provider>
  );
}

export function usePantallasAdmin() {
  const context = useContext(PantallasAdminContext);

  if (!context) {
    throw new Error('usePantallasAdmin debe usarse dentro de PantallasAdminProvider');
  }

  return context;
}