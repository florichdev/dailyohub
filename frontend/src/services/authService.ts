import { api } from './api';
import { User } from '@/stores/useAuthStore';

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
  message?: string;
}

class AuthService {
  /**
   * Register new user
   */
  async register(data: RegisterData) {
    return api.post<{ message: string }>('/api/auth/register', data);
  }

  /**
   * Verify email with code
   */
  async verifyEmail(email: string, code: string) {
    return api.post<{ message: string }>('/api/auth/verify-email', { email, code });
  }

  /**
   * Resend verification code
   */
  async resendVerification(email: string) {
    return api.post<{ message: string }>('/api/auth/resend-verification', { email });
  }

  /**
   * Login user
   */
  async login(data: LoginData) {
    return api.post<AuthResponse>('/api/auth/login', data);
  }

  /**
   * Logout user
   */
  async logout(token?: string) {
    return api.post('/api/auth/logout', undefined, token);
  }

  /**
   * Request password reset
   */
  async forgotPassword(email: string) {
    return api.post<{ message: string }>('/api/auth/forgot-password', { email });
  }

  /**
   * Verify reset code
   */
  async verifyResetCode(email: string, code: string) {
    return api.post<{ valid: boolean; message: string }>('/api/auth/verify-reset-code', { email, code });
  }

  /**
   * Reset password with code
   */
  async resetPassword(email: string, code: string, newPassword: string) {
    return api.post<{ message: string }>('/api/auth/reset-password', { email, code, newPassword });
  }

  async changePassword(
    data: { currentPassword: string; newPassword: string },
    token: string
  ) {
    return api.post<{ message: string }>('/api/auth/change-password', data, token);
  }

  async refresh(refreshToken: string) {
    return api.post<{ accessToken: string; refreshToken: string }>(
      '/api/auth/refresh',
      { refreshToken }
    );
  }
}

export const authService = new AuthService();
