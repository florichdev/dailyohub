import { api } from './api';
import { User } from '@/stores/useAuthStore';

export interface UpdateProfileData {
  displayName?: string;
  email?: string;
}

class UserService {
  async getProfile(token: string) {
    return api.get<User>('/api/user/profile', token);
  }

  async updateProfile(data: UpdateProfileData, token: string) {
    return api.put<User>('/api/user/profile', data, token);
  }

  async uploadAvatar(file: File, token: string) {
    return api.uploadFile<{ avatar: string }>('/api/user/avatar', file, token);
  }

  async deleteAvatar(token: string) {
    return api.delete('/api/user/avatar', token);
  }
}

export const userService = new UserService();
