import { api, ApiResponse } from './api';

export interface Calculation {
  id: string;
  userId: string;
  toolType: string;
  toolName: string;
  inputs: any;
  results: any;
  createdAt: string;
}

export interface HistoryStats {
  count: number;
  limit: number | 'unlimited';
  subscriptionStatus: string;
}

class HistoryService {
  async getHistory(token: string, limit?: number): Promise<ApiResponse<Calculation[]>> {
    const endpoint = limit ? `/api/user/history?limit=${limit}` : '/api/user/history';
    return api.get<Calculation[]>(endpoint, token);
  }

  async getStats(token: string): Promise<ApiResponse<HistoryStats>> {
    return api.get<HistoryStats>('/api/user/history/stats', token);
  }

  async addCalculation(
    toolType: string,
    toolName: string,
    inputs: any,
    results: any,
    token: string
  ): Promise<ApiResponse<Calculation>> {
    return api.post<Calculation>('/api/user/history', {
      toolType,
      toolName,
      inputs,
      results,
    }, token);
  }

  async deleteCalculation(calculationId: string, token: string): Promise<ApiResponse<void>> {
    return api.delete<void>(`/api/user/history/${calculationId}`, token);
  }

  async clearHistory(token: string): Promise<ApiResponse<void>> {
    return api.delete<void>('/api/user/history', token);
  }
}

export const historyService = new HistoryService();
