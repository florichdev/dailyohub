import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '../../stores/adminStore';
import { adminApi } from '../../lib/adminApi';

export function useAdminAuth() {
  const navigate = useNavigate();
  const { login: setLogin, logout: setLogout, isAuthenticated, admin } = useAdminStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (username: string, password: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await adminApi.login(username, password);
      
      if (response.success) {
        setLogin(response.data.token, response.data.admin);
        navigate('/admin/dashboard');
      }
    } catch (err: any) {
      const message = err.response?.data?.message || 'Ошибка входа';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await adminApi.logout();
    } catch (err) {
      console.error('Ошибка выхода:', err);
    } finally {
      setLogout();
      navigate('/admin/login');
    }
  };

  const verifyToken = async () => {
    try {
      const response = await adminApi.verifyToken();
      if (response.success) {
        return true;
      }
      return false;
    } catch (err) {
      setLogout();
      return false;
    }
  };

  return {
    login,
    logout,
    verifyToken,
    loading,
    error,
    isAuthenticated,
    admin
  };
}
