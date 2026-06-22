import { useState, useEffect, useCallback, useRef } from 'react';
import { adminApi } from '../../lib/adminApi';

interface UseAdminUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
  subscriptionStatus?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function useAdminUsers(params: UseAdminUsersParams = {}) {
  const [users, setUsers] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const fetchUsers = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getUsers(params);
      if (requestId !== requestIdRef.current) return;
      if (response.success) {
        setUsers(response.data.users);
        setPagination(response.data.pagination);
      }
    } catch (err: any) {
      if (requestId !== requestIdRef.current) return;
      setError(err.response?.data?.message || 'Ошибка загрузки пользователей');
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [
    params.page,
    params.limit,
    params.search,
    params.role,
    params.status,
    params.subscriptionStatus,
    params.sortBy,
    params.sortOrder,
  ]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const updateUserRole = async (userId: string, role: string) => {
    try {
      const response = await adminApi.updateUserRole(userId, role);
      if (response.success) {
        await fetchUsers();
        return true;
      }
      return false;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Ошибка изменения роли');
    }
  };

  const updateUserStatus = async (userId: string, status: string) => {
    try {
      const response = await adminApi.updateUserStatus(userId, status);
      if (response.success) {
        await fetchUsers();
        return true;
      }
      return false;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Ошибка изменения статуса');
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const response = await adminApi.deleteUser(userId);
      if (response.success) {
        await fetchUsers();
        return true;
      }
      return false;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Ошибка удаления пользователя');
    }
  };

  return {
    users,
    pagination,
    loading,
    error,
    refetch: fetchUsers,
    updateUserRole,
    updateUserStatus,
    deleteUser
  };
}
