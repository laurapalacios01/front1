import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VITS_KEY = '@vits_balance';

export function useVits() {
  const [vits, setVits] = useState(150);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    loadVits();
  }, []);

  const loadVits = async () => {
    try {
      const savedVits = await AsyncStorage.getItem(VITS_KEY);
      if (savedVits) {
        setVits(parseInt(savedVits, 10));
      }
    } catch (error) {
      console.error('Error loading vits:', error);
    }
  };

  const saveVits = async (amount: number) => {
    try {
      await AsyncStorage.setItem(VITS_KEY, amount.toString());
      setVits(amount);
    } catch (error) {
      console.error('Error saving vits:', error);
    }
  };

  const addVits = async (amount: number) => {
    setIsAnimating(true);
    const newAmount = vits + amount;
    await saveVits(newAmount);
    setTimeout(() => setIsAnimating(false), 1000);
  };

  return {
    vits,
    isAnimating,
    addVits,
  };
}
