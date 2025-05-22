import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SnackProgress {
  id: string;
  completed: boolean;
  roadmap_position: number;
  snack_id: string;
  last_one: boolean;
  visibility: boolean;
  user_mood: string | null;
  user_energy: string | null;
  evaluation: string | null;
}

export interface SnackDetail {
  id: string;
  progress_id: string;
  title: string;
  description: string;
  duration: number;
  difficulty: string;
  category: string;
  completed: boolean;
  visibility: boolean;
}

export interface ActivityProgress {
  completedActivities: string[]; // snack_id[]
  currentActivityId: string | null;
  activities: SnackDetail[];
}

export function useActivityProgress() {
  const [progress, setProgress] = useState<ActivityProgress>({
    completedActivities: [],
    currentActivityId: null,
    activities: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      console.log('Tengo token:', token);

      let res = await fetch('https://vitalika.duckdns.org/api/v1/snack-progress/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('Response status de hcaer el fetch del prog:', res.status);
  
      if (!res.ok) {
        throw new Error(`Error al obtener progreso: ${res.status}`);
      }
  
      let data = await res.json();
  
      // 2. Si no hay progreso, crear uno nuevo
      if (!Array.isArray(data) || data.length === 0) {
        console.log('No hay progreso, creando nuevo snack...');
        const createRes = await fetch('https://vitalika.duckdns.org/api/v1/snack-progress/newsnack', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
  
        if (!createRes.ok) {
          const errText = await createRes.text();
          throw new Error(`Error creando progreso inicial: ${errText}`);
        }
  
        // volver a pedir progreso después de crear
        res = await fetch('https://vitalika.duckdns.org/api/v1/snack-progress/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
  
        data = await res.json();
      }
  
      console.log('Response status:', res.status);
      const progressData: SnackProgress[] = await res.json();

      // Filtrar visibles y ordenar
      const visibles = progressData
        .filter(p => p.visibility)
        .sort((a, b) => a.roadmap_position - b.roadmap_position);

      const completed = visibles.filter(p => p.completed).map(p => p.snack_id);
      const current = visibles.find(p => !p.completed)?.snack_id ?? null;

      const snackDetails = await Promise.all(
        visibles.map(async (p) => {
          const resSnack = await fetch(`https://vitalika.duckdns.org/api/v1/snacks/${p.snack_id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const snack = await resSnack.json();

          return {
            id: p.snack_id,
            progress_id: p.id,
            title: snack.name,
            description: snack.description,
            duration: snack.duration,
            difficulty: snack.difficulty,
            category: snack.category,
            completed: p.completed,
            visibility: p.visibility,
          };
        })
      );

      setProgress({
        completedActivities: completed,
        currentActivityId: current,
        activities: snackDetails,
      });
    } catch (error) {
      console.error('Error loading progress from backend:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeActivity = async (progress_id: string) => {
    try {
      const token = await AsyncStorage.getItem('token');

      await fetch(`https://vitalika.duckdns.org/api/v1/snack-progress/${progress_id}/complete`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await loadProgress(); // refresca el estado
    } catch (error) {
      console.error('Error completing activity:', error);
    }
  };

  const resetProgress = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      await fetch('https://vitalika.duckdns.org/api/v1/snack-progress/delete-all', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      await loadProgress();
    } catch (error) {
      console.error('Error resetting progress:', error);
    }
  };

  return {
    progress,
    loading,
    completeActivity,
    resetProgress,
  };
}
