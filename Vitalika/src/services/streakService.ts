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
  console.log('Respuesta de buscar streak por id:', response.data);
  return response.data;
  }
};
