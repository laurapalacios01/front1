import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VITS_KEY = '@vits_balance';

export function useVits() {
  const [vits, setVits] = useState(150);
  const [isAnimating, setIsAnimating] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const fetchTokenAndVits = async () => {
    const storedToken = await AsyncStorage.getItem('token');
    setToken(storedToken);
    if (storedToken) {
      await fetchVitsFromBackend(storedToken);
    }
  };

  useEffect(() => {
    fetchTokenAndVits();
  }, []);

  const fetchVitsFromBackend = async (authToken: string) => {
    try {
      const res = await fetch('https://vitalika.duckdns.org/api/v1/users/me', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      const data = await res.json();
      console.log('✅ Vits cargados del backend:', data.vits);
      setVits(data.vits || 0);
    } catch (error) {
      console.error('❌ Error al cargar vits del backend:', error);
    }
  };

  const updateVits = async (newAmount: number) => {
    if (!token) return;


    try {
      const res = await fetch('https://vitalika.duckdns.org/api/v1/users/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ vits: newAmount }),
      });

      if (res.ok) {
        console.log('✅ Vits actualizados', res); 
      } else {
        console.error('❌ Error actualizando vits en backend:', res.status);
      }
    } catch (error) {
      console.error('❌ Error en updateVits:', error);
    }
  };

  const addVits = async (amount: number) => {
    setIsAnimating(true);
    const newAmount = vits + amount;
    await updateVits(newAmount);
    setTimeout(() => setIsAnimating(false), 1000);
  };

  const lessVits = async (amount: number) => {
    setIsAnimating(true);
    const newAmount = vits - amount;
    console.log("deberia quedar en estos vits", newAmount)
    await updateVits(newAmount);
    setTimeout(() => setIsAnimating(false), 1000);
  };

  return {
    vits,
    isAnimating,
    updateVits,
    addVits,
    lessVits,
    fetchTokenAndVits,
  };
}
