import axios, { AxiosInstance } from 'axios';
import { useAdminStore } from '../stores/adminStore';
import { API_URL } from './apiUrl';

class AdminApi {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: `${API_URL}/api/admin`,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Добавляем токен к каждому запросу
    this.api.interceptors.request.use((config) => {
      const token = useAdminStore.getState().token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Обрабатываем ошибки авторизации
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          useAdminStore.getState().logout();
          window.location.href = '/admin/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async login(username: string, password: string) {
    const response = await this.api.post('/auth/login', { username, password });
    return response.data;
  }

  async verifyToken() {
    const response = await this.api.get('/auth/verify');
    return response.data;
  }

  async logout() {
    const response = await this.api.post('/auth/logout');
    return response.data;
  }

  // Dashboard
  async getDashboardStats() {
    const response = await this.api.get('/dashboard/stats');
    return response.data;
  }

  async getRegistrationStats(period: number = 30) {
    const response = await this.api.get('/dashboard/registrations', {
      params: { period }
    });
    return response.data;
  }

  async getRecentActivity(limit: number = 20) {
    const response = await this.api.get('/dashboard/activity', {
      params: { limit }
    });
    return response.data;
  }

  // Users
  async getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
    subscriptionStatus?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== '' && value !== undefined && value !== null
      )
    );
    const response = await this.api.get('/users', { params: cleanParams });
    return response.data;
  }

  async getUserById(id: string) {
    const response = await this.api.get(`/users/${id}`);
    return response.data;
  }

  async updateUserRole(id: string, role: string) {
    const response = await this.api.patch(`/users/${id}/role`, { role });
    return response.data;
  }

  async updateUserStatus(id: string, status: string) {
    const response = await this.api.patch(`/users/${id}/status`, { status });
    return response.data;
  }

  async updateUserSubscription(id: string, subscriptionStatus: string) {
    const response = await this.api.patch(`/users/${id}/subscription`, { subscriptionStatus });
    return response.data;
  }

  async deleteUser(id: string) {
    const response = await this.api.delete(`/users/${id}`);
    return response.data;
  }

  async getUserActivity(id: string, limit: number = 50) {
    const response = await this.api.get(`/users/${id}/activity`, {
      params: { limit }
    });
    return response.data;
  }

  // Logs
  async getLogs(params: {
    page?: number;
    limit?: number;
    adminId?: string;
    action?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const response = await this.api.get('/logs', { params });
    return response.data;
  }
}

export const adminApi = new AdminApi();
