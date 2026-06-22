import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Admin {
  id: string;
  username: string;
  displayName: string | null;
  role: string;
  avatar?: string | null;
}

interface AdminState {
  isAuthenticated: boolean;
  admin: Admin | null;
  token: string | null;
  
  // Actions
  login: (token: string, admin: Admin) => void;
  logout: () => void;
  setAdmin: (admin: Admin) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      admin: null,
      token: null,

      login: (token, admin) => {
        set({
          isAuthenticated: true,
          token,
          admin
        });
      },

      logout: () => {
        set({
          isAuthenticated: false,
          token: null,
          admin: null
        });
      },

      setAdmin: (admin) => {
        set({ admin });
      }
    }),
    {
      name: 'admin-storage',
      partialize: (state) => ({
        token: state.token,
        admin: state.admin,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
