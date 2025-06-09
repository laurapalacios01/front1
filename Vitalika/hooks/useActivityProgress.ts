import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculatePositions } from '@/data/stages'; 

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
  position: { x: number; y: number };
  last_one: boolean;
  icon: string;
}

export interface ActivityProgress {
  completedActivities: string[]; 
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
      //console.log('Tengo token:', token);

      let res = await fetch('https://vitalika.duckdns.org/api/v1/snack-progress/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      //console.log('Response status de hcaer el fetch del prog:', res.status);
  
      if (!res.ok) {
        throw new Error(`Error al obtener progreso: ${res.status}`);
      }
      
  
      const progressData: SnackProgress[] = await res.json();
      console.log('Progress data:', progressData);


      if (progressData.length === 1 && progressData[0].last_one) {
        //console.log("entre a crear mas snacks.");
        const userId = progressData[0].id;
        //console.log("ID del usuario:", userId);
        const resRecom = await fetch(`https://vitalika.duckdns.org/api/v1/snack-progress/recommendation/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        //console.log('Response status de crear 5 +:', resRecom.status);
        if (resRecom.ok) {
          //console.log("Recomendaciones generadas.");
          await loadProgress(); 
        } else {
          console.error("Error al generar recomendaciones:", resRecom.status);
        }
      }      

      // Asignar posiciones según roadmap_position
      const positions = calculatePositions();
      const ordered = progressData
        .sort((a, b) => a.roadmap_position - b.roadmap_position)
        .map((p, index) => ({ ...p, position: positions[index] }));

      const completed = ordered.filter(p => p.completed).map(p => p.snack_id);
      const current = ordered.find(p => !p.completed)?.snack_id ?? null;

      const snackDetails = await Promise.all(
        ordered.map(async (p) => {
          //console.log('Snack ID:', p.snack_id);
          //console.log('Visibilidad ID:', p.visibility);
          //console.log('Completado ID:', p.completed);

          const resSnack = await fetch(`https://vitalika.duckdns.org/api/v1/snacks/${p.snack_id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          //console.log('Response status de hcaer el fetch del snack:', resSnack.status);
          const snack = await resSnack.json();
          //console.log('Snack:', snack);

          return {
            id: p.snack_id,
            progress_id: p.id,
            title: snack.name,
            description: snack.description,
            duration: snack.duration_min,
            difficulty: snack.difficulty,
            category: snack.category,
            completed: p.completed,
            visibility: p.visibility,
            position: p.position,
            last_one: p.last_one,
            icon: snack.icon, 
          };
        })
      );

      setProgress({
        completedActivities: completed,
        currentActivityId: current,
        activities: snackDetails,
      })
      ;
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
      //console.log('Activity completed:', progress_id);

      await loadProgress();
    } catch (error) {
      console.error('Error completing activity:', error);
    }
  };

  // No lo estamos usando 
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
    loadProgress,
  };
}
