// src/services/streakService.ts
import api from './api';

export interface StreakProgress {
  id: string;
  user_id: string;
  streak_id: string;
  start_date: string; 
  completed_at: string; 
  final_day: number;
  success: boolean;
  last_streak_date: string; 
  current_streak: number;
}

export interface StreakDetail {
  id: string;
  name: string;
  description: string;
  duration: number;
  reward: number;
  icon: string; 
}

export const streakService = {
  ensureProgress: async () => {
    const response = await api.post('/streaks_progress/ensure');
    return response.data;
  },

  getStreakById: async (streakId: string) => {
    //cambiar por post recomienda gpt
    const response = await api.get(`/streaks/{${streakId}}`);
  //console.log('Respuesta de buscar streak por id:', response.data);
  return response.data;
  },

  //no usar
  getActiveSnackStreak: async () => {
    const response = await api.get('/snack_streaks/active');
    //console.log('Snack streak activo:', response.data);
    return response.data;
  },

  createGetSnackStreak: async (snack_id: string) => {
    const response = await api.post('/snack_streaks/', {
      snack_id,
    });
    //console.log('Snack streak creado/obtenido:', response.data);
    return response.data;
  },

  updateSnackStreak: async (snack_id: string) => {
    const response = await api.patch('/snack_streaks/', {
      snack_id,
    });
    //console.log('Snack streak actualizado:', response.data);
    return response.data;
  },

  markStreakAsCompleted: async () => {
    const response = await api.patch('/streaks_progress/me/active');
    //console.log('Reto marcado como completado:', response.data);
    return response.data;
  }  
  
  
};
