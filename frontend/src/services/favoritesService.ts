import axios from 'axios';

import { API_URL } from '@/lib/apiUrl';

export interface Favorite {
  id: string;
  userId: string;
  toolId: string;
  toolName: string;
  category: string;
  createdAt: string;
}

export interface FavoriteStats {
  count: number;
  limit: number | 'unlimited';
  subscriptionStatus: string;
}

class FavoritesService {
  /**
   * Получить все избранные инструменты
   */
  async getFavorites(token: string) {
    const response = await axios.get<{ success: boolean; data: Favorite[] }>(
      `${API_URL}/api/user/favorites`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  }

  /**
   * Получить статистику избранного
   */
  async getStats(token: string) {
    const response = await axios.get<{ success: boolean; data: FavoriteStats }>(
      `${API_URL}/api/user/favorites/stats`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  }

  /**
   * Добавить инструмент в избранное
   */
  async addFavorite(
    toolId: string,
    toolName: string,
    category: string,
    token: string
  ) {
    const response = await axios.post<{ success: boolean; data: Favorite; message?: string }>(
      `${API_URL}/api/user/favorites`,
      { toolId, toolName, category },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  }

  /**
   * Удалить инструмент из избранного по ID
   */
  async removeFavorite(favoriteId: string, token: string) {
    const response = await axios.delete<{ success: boolean; message?: string }>(
      `${API_URL}/api/user/favorites/${favoriteId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  }

  /**
   * Удалить инструмент из избранного по toolId
   */
  async removeFavoriteByToolId(toolId: string, token: string) {
    const response = await axios.delete<{ success: boolean; message?: string }>(
      `${API_URL}/api/user/favorites/tool/${toolId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  }

  /**
   * Проверить, находится ли инструмент в избранном
   */
  async checkFavorite(toolId: string, token: string) {
    const response = await axios.get<{ success: boolean; data: { isFavorite: boolean } }>(
      `${API_URL}/api/user/favorites/check/${toolId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  }
}

export const favoritesService = new FavoritesService();
