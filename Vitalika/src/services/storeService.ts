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

export const storeService = {
  getProducts: async (): Promise<Product[]> => {
    const response = await api.get('/rewards/user');
    return response.data;
  },
};
