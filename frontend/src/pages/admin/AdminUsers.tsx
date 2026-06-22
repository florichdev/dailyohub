import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAdminUsers } from '../../hooks/admin/useAdminUsers';
import UserFilters from '../../components/admin/UserFilters';
import UserTable from '../../components/admin/UserTable';
import Pagination from '../../components/admin/Pagination';
import { AlertCircle, RefreshCw, Download } from 'lucide-react';
import { exportToExcel, formatUsersForExport } from '@/utils/excelExport';
import { useThemeStore } from '@/stores/useThemeStore';

export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] = useState('');
  const { theme } = useThemeStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, role, status, subscriptionStatus]);

  const {
    users,
    pagination,
    loading,
    error,
    refetch,
    updateUserRole,
    updateUserStatus,
    deleteUser
  } = useAdminUsers({
    page,
    limit: 20,
    search: debouncedSearch,
    role,
    status,
    subscriptionStatus
  });

  const handleReset = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setRole('');
    setStatus('');
    setSubscriptionStatus('');
    setPage(1);
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateUserRole(userId, newRole);
      toast.success('Роль пользователя успешно изменена');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleUpdateStatus = async (userId: string, newStatus: string) => {
    try {
      await updateUserStatus(userId, newStatus);
      toast.success('Статус пользователя успешно изменен');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (userId: string) => {
    try {
      await deleteUser(userId);
      toast.success('Пользователь успешно удален');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleExport = () => {
    if (users.length === 0) {
      toast.error('Нет данных для экспорта');
      return;
    }
    
    const formattedData = formatUsersForExport(users);
    exportToExcel(formattedData, 'users');
    toast.success('Данные экспортированы');
  };

  const hasActiveFilters = debouncedSearch || role || status || subscriptionStatus;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Пользователи
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Управление пользователями платформы
            {pagination?.total != null && (
              <span className="ml-2">({pagination.total} всего)</span>
            )}
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex-1 sm:flex-initial justify-center"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Экспорт</span>
          </button>
          <button
            onClick={refetch}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors flex-1 sm:flex-initial justify-center ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Обновить</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <UserFilters
        search={searchInput}
        role={role}
        status={status}
        subscriptionStatus={subscriptionStatus}
        onSearchChange={setSearchInput}
        onRoleChange={setRole}
        onStatusChange={setStatus}
        onSubscriptionChange={setSubscriptionStatus}
        onReset={handleReset}
      />

      {/* Error */}
      {error && (
        <div className={`rounded-lg p-4 flex items-start gap-3 border ${
          theme === 'dark' ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'
        }`}>
          <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
            theme === 'dark' ? 'text-red-400' : 'text-red-600'
          }`} />
          <div className="flex-1">
            <p className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-800'}`}>{error}</p>
            <button
              onClick={refetch}
              className={`mt-2 text-sm font-medium ${
                theme === 'dark' ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
              }`}
            >
              Попробовать снова
            </button>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <>
          {users.length === 0 ? (
            <div className={`rounded-lg p-12 text-center ${
              theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500 shadow'
            }`}>
              {hasActiveFilters
                ? 'Пользователи по заданным фильтрам не найдены'
                : 'Пользователи не найдены'}
            </div>
          ) : (
            <UserTable
              users={users}
              onUpdateRole={handleUpdateRole}
              onUpdateStatus={handleUpdateStatus}
              onDelete={handleDelete}
            />
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
