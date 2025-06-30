// src/services/storeService.ts
import api from './api';

export interface Product {
  id: string;
  name: string;
  type: string;
  cost_in_vits: number;
  description: string;
  image_url?: string | null;
  icon?: string | null;
}

export const getUserRewards = async () => {
  const res = await api.get('/user_rewards/');
  const raw = res.data;

  const detailed = await Promise.all(
    raw.map(async (r: any) => {
      try {
        const rewardRes = await api.get(`/rewards/${r.reward_id}`);
        return {
          ...rewardRes.data,
          id: r.id,
          redeemed_at: r.redeemed_at,
          status: r.status || 'active',
        };
      } catch {
        return null;
      }
    })
  );

  return detailed.filter(Boolean);
};


export const storeService = {
  getProducts: async (): Promise<Product[]> => {
    const response = await api.get('/rewards/user');
    return response.data;
  },

  getUserRewards,
};
