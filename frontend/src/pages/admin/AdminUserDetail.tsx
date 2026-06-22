import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAdminUserDetail } from '../../hooks/admin/useAdminUserDetail';
import {
  ArrowLeft, User, Mail, Calendar, Shield, Ban, Trash2,
  Activity, Heart, Calculator, AlertCircle, CheckCircle, XCircle, Crown, CreditCard
} from 'lucide-react';
import { useState } from 'react';
import { useThemeStore } from '@/stores/useThemeStore';

export default function AdminUserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { theme } = useThemeStore();
  const { user, loading, error, updateRole, updateStatus, updateSubscription, deleteUser } = useAdminUserDetail(id!);
  const [actionLoading, setActionLoading] = useState(false);

  const cardClass = `rounded-lg shadow p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`;
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const textSecondary = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const innerBg = theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50';

  const handleRoleChange = async () => {
    const newRole = user.role === 'USER' ? 'ADMIN' : 'USER';
    if (!window.confirm(`Изменить роль на ${newRole}?`)) return;
    setActionLoading(true);
    try {
      await updateRole(newRole);
      toast.success('Роль успешно изменена');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!window.confirm(`Изменить статус на ${newStatus}?`)) return;
    setActionLoading(true);
    try {
      await updateStatus(newStatus);
      toast.success('Статус успешно изменен');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubscriptionChange = async (newStatus: string) => {
    if (!window.confirm(`Изменить подписку на ${newStatus}?`)) return;
    setActionLoading(true);
    try {
      await updateSubscription(newStatus);
      toast.success('Подписка успешно изменена');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Удалить пользователя @${user.username}? Это действие необратимо!`)) return;
    setActionLoading(true);
    try {
      await deleteUser();
      toast.success('Пользователь успешно удален');
      navigate('/admin/users');
    } catch (err: any) {
      toast.error(err.message);
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="space-y-6">
        <Link to="/admin/users" className={`inline-flex items-center gap-2 ${textSecondary} hover:opacity-80`}>
          <ArrowLeft className="w-4 h-4" />
          Назад к списку
        </Link>
        <div className={`rounded-lg p-4 flex items-start gap-3 border ${
          theme === 'dark' ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'
        }`}>
          <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
            theme === 'dark' ? 'text-red-400' : 'text-red-600'
          }`} />
          <p className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-800'}`}>
            {error || 'Пользователь не найден'}
          </p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    if (status === 'ACTIVE') return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (status === 'BANNED') return <XCircle className="w-5 h-5 text-red-500" />;
    return <AlertCircle className="w-5 h-5 text-yellow-500" />;
  };

  const subscriptionBadge = (status: string) => {
    const styles = {
      FREE: theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700',
      PREMIUM: theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700',
      PRO: theme === 'dark' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700',
    };
    return styles[status as keyof typeof styles] || styles.FREE;
  };

  return (
    <div className="space-y-6">
      <Link to="/admin/users" className={`inline-flex items-center gap-2 ${textSecondary} hover:opacity-80`}>
        <ArrowLeft className="w-4 h-4" />
        Назад к списку
      </Link>

      <div className={cardClass}>
        <div className="flex flex-col sm:flex-row items-start gap-6">
          {user.avatar ? (
            <img src={user.avatar} alt={user.username} className="w-24 h-24 rounded-full" />
          ) : (
            <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
              theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
            }`}>
              <User className={`w-12 h-12 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
            </div>
          )}

          <div className="flex-1 w-full">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className={`text-2xl font-bold ${textPrimary}`}>
                  {user.displayName || user.username}
                </h1>
                <p className={`mt-1 ${textSecondary}`}>@{user.username}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {user.role === 'ADMIN' ? (
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    theme === 'dark' ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-800'
                  }`}>
                    <Shield className="w-4 h-4 mr-1" />
                    Администратор
                  </span>
                ) : (
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-800'
                  }`}>
                    Пользователь
                  </span>
                )}
                <div className="flex items-center gap-1">
                  {getStatusIcon(user.status)}
                  <span className={`text-sm font-medium ${textPrimary}`}>
                    {user.status === 'ACTIVE' && 'Активен'}
                    {user.status === 'BANNED' && 'Заблокирован'}
                    {user.status === 'SUSPENDED' && 'Приостановлен'}
                  </span>
                </div>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${subscriptionBadge(user.subscriptionStatus)}`}>
                  <Crown className="w-4 h-4 mr-1" />
                  {user.subscriptionStatus}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {user.email && (
                <div className={`flex items-center gap-2 ${textSecondary}`}>
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{user.email}</span>
                  {user.emailVerified && (
                    <span className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                      ✓
                    </span>
                  )}
                </div>
              )}
              <div className={`flex items-center gap-2 ${textSecondary}`}>
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  Регистрация: {new Date(user.createdAt).toLocaleDateString('ru-RU')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={`mt-6 pt-6 border-t flex flex-wrap gap-3 ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <button
            onClick={handleRoleChange}
            disabled={actionLoading}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            <Shield className="w-4 h-4" />
            Роль → {user.role === 'USER' ? 'ADMIN' : 'USER'}
          </button>

          {user.status === 'ACTIVE' ? (
            <button
              onClick={() => handleStatusChange('BANNED')}
              disabled={actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
            >
              <Ban className="w-4 h-4" />
              Заблокировать
            </button>
          ) : (
            <button
              onClick={() => handleStatusChange('ACTIVE')}
              disabled={actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              Разблокировать
            </button>
          )}

          <select
            value={user.subscriptionStatus}
            onChange={(e) => handleSubscriptionChange(e.target.value)}
            disabled={actionLoading}
            className={`px-4 py-2 border rounded-lg text-sm ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          >
            <option value="FREE">Free</option>
            <option value="PREMIUM">Premium</option>
            <option value="PRO">Pro</option>
          </select>

          {user.role !== 'ADMIN' && (
            <button
              onClick={handleDelete}
              disabled={actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors sm:ml-auto"
            >
              <Trash2 className="w-4 h-4" />
              Удалить
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
              <Calculator className={`w-6 h-6 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
            </div>
            <div>
              <p className={`text-sm ${textSecondary}`}>Расчёты</p>
              <p className={`text-2xl font-bold ${textPrimary}`}>{user.calculations?.length || 0}</p>
            </div>
          </div>
        </div>
        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-purple-900/30' : 'bg-purple-100'}`}>
              <Heart className={`w-6 h-6 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
            </div>
            <div>
              <p className={`text-sm ${textSecondary}`}>Избранное</p>
              <p className={`text-2xl font-bold ${textPrimary}`}>{user.favorites?.length || 0}</p>
            </div>
          </div>
        </div>
        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-green-900/30' : 'bg-green-100'}`}>
              <Activity className={`w-6 h-6 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
            </div>
            <div>
              <p className={`text-sm ${textSecondary}`}>Сессии</p>
              <p className={`text-2xl font-bold ${textPrimary}`}>{user.sessions?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {user.calculations?.length > 0 && (
        <div className={cardClass}>
          <h2 className={`text-lg font-semibold mb-4 ${textPrimary}`}>Последние расчёты</h2>
          <div className="space-y-3">
            {user.calculations.slice(0, 10).map((calc: any) => (
              <div key={calc.id} className={`flex items-center justify-between p-3 rounded-lg ${innerBg}`}>
                <div>
                  <p className={`font-medium ${textPrimary}`}>{calc.toolName}</p>
                  <p className={`text-sm ${textSecondary}`}>{calc.toolType}</p>
                </div>
                <p className={`text-sm ${textSecondary}`}>
                  {new Date(calc.createdAt).toLocaleString('ru-RU')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {user.favorites?.length > 0 && (
        <div className={cardClass}>
          <h2 className={`text-lg font-semibold mb-4 ${textPrimary}`}>Избранные инструменты</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {user.favorites.map((fav: any) => (
              <div key={fav.id} className={`p-3 rounded-lg ${
                theme === 'dark' ? 'bg-purple-900/20' : 'bg-purple-50'
              }`}>
                <p className={`font-medium text-sm ${textPrimary}`}>{fav.toolName}</p>
                <p className={`text-xs mt-1 ${textSecondary}`}>{fav.category}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {user.transactions?.length > 0 && (
        <div className={cardClass}>
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className={`w-5 h-5 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
            <h2 className={`text-lg font-semibold ${textPrimary}`}>История платежей</h2>
          </div>
          <div className="space-y-3">
            {user.transactions.map((tx: any) => (
              <div key={tx.id} className={`flex items-center justify-between p-3 rounded-lg ${innerBg}`}>
                <div>
                  <p className={`font-medium ${textPrimary}`}>
                    {tx.subscriptionType} — {tx.amount} {tx.currency}
                  </p>
                  <p className={`text-sm ${textSecondary}`}>
                    {tx.description || tx.status}
                    {tx.isTestMode && ' (тест)'}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    tx.status === 'succeeded'
                      ? theme === 'dark' ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'
                      : theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tx.status}
                  </span>
                  <p className={`text-xs mt-1 ${textSecondary}`}>
                    {new Date(tx.createdAt).toLocaleDateString('ru-RU')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
