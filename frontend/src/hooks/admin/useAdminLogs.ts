import { useState, useEffect } from 'react';
import { adminApi } from '../../lib/adminApi';

interface UseAdminLogsParams {
  page?: number;
  limit?: number;
  adminId?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
}

export function useAdminLogs(params: UseAdminLogsParams = {}) {
  const [logs, setLogs] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getLogs(params);
      if (response.success) {
        setLogs(response.data.logs);
        setPagination(response.data.pagination);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка загрузки логов');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [
    params.page,
    params.limit,
    params.adminId,
    params.action,
    params.startDate,
    params.endDate
  ]);

  return {
    logs,
    pagination,
    loading,
    error,
    refetch: fetchLogs
  };
}
