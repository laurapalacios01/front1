import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

interface VitsContextType {
  vits: number;
  refreshVits: () => Promise<void>;
}

const VitsContext = createContext<VitsContextType>({
  vits: 0,
  refreshVits: async () => {},
});

export const VitsProvider = ({ children }: { children: React.ReactNode }) => {
  const [vits, setVits] = useState(0);

  const refreshVits = async () => {
    try {
      const res = await api.get('/users/me');
      setVits(res.data.vits || 0);
    } catch (error) {
      console.error('❌ Error al refrescar vits:', error);
    }
  };

  useEffect(() => {
    refreshVits();
  }, []);

  return (
    <VitsContext.Provider value={{ vits, refreshVits }}>
      {children}
    </VitsContext.Provider>
  );
};

export const useVits = () => useContext(VitsContext);
