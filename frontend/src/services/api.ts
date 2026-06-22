import { API_URL } from '@/lib/apiUrl';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async parseResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw {
        success: false,
        error: {
          code: 'INVALID_RESPONSE',
          message: `Unexpected response (${response.status})`,
        },
      };
    }
    return response.json();
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    token?: string,
    retry = true
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      credentials: 'include',
    };

    try {
      const response = await fetch(url, config);
      const data = await this.parseResponse<T>(response);

      if (!response.ok) {
        if (
          retry &&
          token &&
          ((data as ApiResponse)?.error?.code === 'AUTH_1004' ||
            (data as ApiResponse)?.error?.code === 'AUTH_1003') &&
          endpoint !== '/api/auth/refresh'
        ) {
          const { useAuthStore } = await import('@/stores/useAuthStore');
          const { authService } = await import('@/services/authService');
          const refreshToken = useAuthStore.getState().refreshToken;
          if (refreshToken) {
            const refreshed = await authService.refresh(refreshToken);
            if (refreshed.success && refreshed.data) {
              useAuthStore.getState().setTokens(
                refreshed.data.accessToken,
                refreshed.data.refreshToken
              );
              return this.request<T>(endpoint, options, refreshed.data.accessToken, false);
            }
          }
        }
        throw data;
      }

      return data;
    } catch (error: any) {
      if (error?.error) {
        throw error;
      }
      throw {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: error.message || 'Network error occurred',
        },
      };
    }
  }

  async get<T>(endpoint: string, token?: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' }, token);
  }

  async post<T>(
    endpoint: string,
    data?: any,
    token?: string
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }, token);
  }

  async put<T>(
    endpoint: string,
    data?: any,
    token?: string
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }, token);
  }

  async delete<T>(endpoint: string, token?: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' }, token);
  }

  async uploadFile<T>(
    endpoint: string,
    file: File,
    token?: string
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('avatar', file);

    const url = `${this.baseURL}${endpoint}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });

      const data = await this.parseResponse<T>(response);

      if (!response.ok) {
        throw data;
      }

      return data;
    } catch (error: any) {
      if (error?.error) {
        throw error;
      }
      throw {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: error.message || 'Network error occurred',
        },
      };
    }
  }
}

export const api = new ApiClient(API_URL);
