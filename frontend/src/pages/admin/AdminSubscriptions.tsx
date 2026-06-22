import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '@/stores/adminStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { Crown, Users, TrendingUp, Search, Filter, Calendar, Edit, Plus, Zap, Star, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportToExcel, formatSubscriptionsForExport } from '@/utils/excelExport';
import { useAdminUsers } from '@/hooks/admin/useAdminUsers';
import { adminApi } from '@/lib/adminApi';
import Pagination from '@/components/admin/Pagination';

interface UserSubscription {
  id: string;
  username: string;
  displayName: string | null;
  email: string;
  subscriptionStatus: 'FREE' | 'PREMIUM' | 'PRO';
  role?: string;
  createdAt: string;
}

export default function AdminSubscriptions() {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAdminStore();
  const { theme } = useThemeStore();
  
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'FREE' | 'PREMIUM' | 'PRO'>('ALL');
  const [stats, setStats] = useState({
    total: 0,
    free: 0,
    premium: 0,
    pro: 0,
    revenue: 0,
  });

  const { users, pagination, loading, refetch } = useAdminUsers({
    page,
    limit: 20,
    search: debouncedSearch || undefined,
    subscriptionStatus: filterStatus === 'ALL' ? undefined : filterStatus,
  });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filterStatus]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate('/admin/login');
      return;
    }

    const loadStats = async () => {
      try {
        const res = await adminApi.getDashboardStats();
        if (res.success && res.data) {
          const subs = res.data.subscriptions || {};
          setStats({
            total: (subs.free || 0) + (subs.premium || 0) + (subs.pro || 0),
            free: subs.free || 0,
            premium: subs.premium || 0,
            pro: subs.pro || 0,
            revenue: res.data.transactions?.revenue || 0,
          });
        }
      } catch {
        toast.error('Ошибка загрузки статистики');
      }
    };

    loadStats();
  }, [isAuthenticated, token, navigate]);

  const handleUpdateSubscription = async (userId: string, newStatus: 'FREE' | 'PREMIUM' | 'PRO') => {
    try {
      const response = await adminApi.updateUserSubscription(userId, newStatus);
      if (!response.success) {
        throw new Error('Failed to update subscription');
      }
      toast.success('Подписка обновлена');
      refetch();
      const statsRes = await adminApi.getDashboardStats();
      if (statsRes.success && statsRes.data) {
        const subs = statsRes.data.subscriptions || {};
        setStats((prev) => ({
          ...prev,
          free: subs.free || 0,
          premium: subs.premium || 0,
          pro: subs.pro || 0,
          total: (subs.free || 0) + (subs.premium || 0) + (subs.pro || 0),
        }));
      }
    } catch (error: any) {
      console.error('Error updating subscription:', error);
      toast.error(error.response?.data?.message || error.message || 'Ошибка обновления подписки');
    }
  };

  const filteredUsers = users as UserSubscription[];

  const getSubscriptionBadge = (status: string) => {
    const badges = {
      FREE: { bg: 'bg-gray-100 text-gray-700', darkBg: 'bg-gray-700 text-gray-300', label: 'Free' },
      PREMIUM: { bg: 'bg-blue-100 text-blue-700', darkBg: 'bg-blue-900/30 text-blue-400', label: 'Premium' },
      PRO: { bg: 'bg-yellow-100 text-yellow-700', darkBg: 'bg-yellow-900/30 text-yellow-400', label: 'Pro' },
    };
    
    const badge = badges[status as keyof typeof badges] || badges.FREE;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
        theme === 'dark' ? badge.darkBg : badge.bg
      }`}>
        {badge.label}
      </span>
    );
  };

  const handleExport = () => {
    if (filteredUsers.length === 0) {
      toast.error('Нет данных для экспорта');
      return;
    }
    
    const formattedData = formatSubscriptionsForExport(filteredUsers);
    exportToExcel(formattedData, 'subscriptions');
    toast.success('Данные экспортированы');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className={`text-2xl md:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Управление подписками
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Просмотр и управление подписками пользователей
          </p>
        </div>
        <button
          onClick={handleExport}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors w-full sm:w-auto justify-center ${
            theme === 'dark'
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Экспорт</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Всего пользователей
              </p>
              <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {stats.total}
              </p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Free
              </p>
              <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {stats.free}
              </p>
            </div>
            <div className="w-10 h-10 border-2 border-green-500 rounded-full flex items-center justify-center">
              <Star className="w-5 h-5 text-green-500" />
            </div>
          </div>
        </div>

        <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Premium
              </p>
              <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {stats.premium}
              </p>
            </div>
            <Zap className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Pro
              </p>
              <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {stats.pro}
              </p>
            </div>
            <Crown className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Доход (ЮKassa)
              </p>
              <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {stats.revenue.toLocaleString()}₽
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`} />
            <input
              type="text"
              placeholder="Поиск по имени, email..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className={`w-full pl-10 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value as any); setPage(1); }}
              className={`px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="ALL">Все подписки</option>
              <option value="FREE">Free</option>
              <option value="PREMIUM">Premium</option>
              <option value="PRO">Pro</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className={`rounded-xl shadow overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Пользователь
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Email
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Подписка
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Дата регистрации
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Действия
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {filteredUsers.map((user) => (
                <tr key={user.id} className={theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {user.displayName || user.username}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        @{user.username}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                      {user.email || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getSubscriptionBadge(user.subscriptionStatus)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                      {new Date(user.createdAt).toLocaleDateString('ru-RU')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <select
                        value={user.subscriptionStatus}
                        onChange={(e) => handleUpdateSubscription(user.id, e.target.value as any)}
                        className={`text-sm px-3 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          theme === 'dark'
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="FREE">Free</option>
                        <option value="PREMIUM">Premium</option>
                        <option value="PRO">Pro</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
              Пользователи не найдены
            </p>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="mt-6">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
