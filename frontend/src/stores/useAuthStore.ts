import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  username: string;
  slug: string;
  displayName?: string;
  displayNameLastChanged?: string | null;
  email: string;
  role: 'USER' | 'ADMIN';
  avatar?: string | null;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  subscriptionStatus: 'FREE' | 'PREMIUM' | 'PRO';
  isProfilePublic?: boolean;
  createdAt: string;
  updatedAt: string;
  lastActiveAt?: string | null;
  telegramUsername?: string;
  googleEmail?: string;
  googleName?: string;
  githubUsername?: string;
  githubName?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setTokens: (token: string, refreshToken: string) => void;
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ 
        user, 
        isAuthenticated: !!user 
      }),

      setToken: (token) => set({ token }),

      setTokens: (token, refreshToken) => set({ token, refreshToken }),

      login: (user, token, refreshToken) => set({ 
        user, 
        token,
        refreshToken,
        isAuthenticated: true 
      }),

      logout: () => set({ 
        user: null, 
        token: null,
        refreshToken: null,
        isAuthenticated: false 
      }),

      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null
      })),

      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
