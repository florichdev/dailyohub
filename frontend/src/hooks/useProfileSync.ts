import { useEffect } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { userService } from '@/services/userService';

/**
 * Хук для синхронизации профиля пользователя с сервером
 * Автоматически обновляет данные при фокусе на окне
 */
export function useProfileSync() {
  const { token, updateUser, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const syncProfile = async () => {
      try {
        const response = await userService.getProfile(token);
        if (response.success && response.data) {
          updateUser(response.data);
        }
      } catch (error) {
        console.error('Error syncing profile:', error);
      }
    };

    // Синхронизация при фокусе на окне
    const handleFocus = () => {
      syncProfile();
    };

    window.addEventListener('focus', handleFocus);

    // Начальная синхронизация
    syncProfile();

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [token, isAuthenticated, updateUser]);
}
