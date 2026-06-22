import { useState, useEffect } from 'react';
import { adminApi } from '../../lib/adminApi';

export function useAdminUserDetail(userId: string) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getUserById(userId);
      if (response.success) {
        setUser(response.data.user);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка загрузки пользователя');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchUser();
    }
  }, [userId]);

  const updateRole = async (role: string) => {
    try {
      const response = await adminApi.updateUserRole(userId, role);
      if (response.success) {
        await fetchUser();
        return true;
      }
      return false;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Ошибка изменения роли');
    }
  };

  const updateStatus = async (status: string) => {
    try {
      const response = await adminApi.updateUserStatus(userId, status);
      if (response.success) {
        await fetchUser();
        return true;
      }
      return false;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Ошибка изменения статуса');
    }
  };

  const updateSubscription = async (subscriptionStatus: string) => {
    try {
      const response = await adminApi.updateUserSubscription(userId, subscriptionStatus);
      if (response.success) {
        await fetchUser();
        return true;
      }
      return false;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Ошибка изменения подписки');
    }
  };

  const deleteUser = async () => {
    try {
      const response = await adminApi.deleteUser(userId);
      if (response.success) {
        return true;
      }
      return false;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Ошибка удаления пользователя');
    }
  };

  return {
    user,
    loading,
    error,
    refetch: fetchUser,
    updateRole,
    updateStatus,
    updateSubscription,
    deleteUser
  };
}
