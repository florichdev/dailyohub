import { useState } from 'react';
import { Eye, Shield, Ban, Trash2, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import ConfirmModal from './ConfirmModal';
import { useThemeStore } from '@/stores/useThemeStore';

interface User {
  id: string;
  username: string;
  displayName: string | null;
  email: string | null;
  avatar: string | null;
  role: string;
  status: string;
  subscriptionStatus?: string;
  emailVerified?: boolean;
  createdAt: string;
  _count: {
    calculations: number;
    favorites: number;
  };
}

interface UserTableProps {
  users: User[];
  onUpdateRole: (userId: string, role: string) => Promise<void>;
  onUpdateStatus: (userId: string, status: string) => Promise<void>;
  onDelete: (userId: string) => Promise<void>;
}

export default function UserTable({
  users,
  onUpdateRole,
  onUpdateStatus,
  onDelete
}: UserTableProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { theme } = useThemeStore();
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'role' | 'status' | 'delete';
    userId: string;
    username: string;
    currentValue?: string;
  }>({
    isOpen: false,
    type: 'role',
    userId: '',
    username: ''
  });

  const handleRoleChange = (userId: string, currentRole: string, username: string) => {
    setConfirmModal({
      isOpen: true,
      type: 'role',
      userId,
      username,
      currentValue: currentRole
    });
  };

  const handleStatusChange = (userId: string, currentStatus: string, username: string) => {
    setConfirmModal({
      isOpen: true,
      type: 'status',
      userId,
      username,
      currentValue: currentStatus
    });
  };

  const handleDelete = (userId: string, username: string) => {
    setConfirmModal({
      isOpen: true,
      type: 'delete',
      userId,
      username
    });
  };

  const handleConfirm = async () => {
    setActionLoading(confirmModal.userId);
    try {
      if (confirmModal.type === 'role') {
        const newRole = confirmModal.currentValue === 'USER' ? 'ADMIN' : 'USER';
        await onUpdateRole(confirmModal.userId, newRole);
      } else if (confirmModal.type === 'status') {
        const newStatus = confirmModal.currentValue === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
        await onUpdateStatus(confirmModal.userId, newStatus);
      } else if (confirmModal.type === 'delete') {
        await onDelete(confirmModal.userId);
      }
      setConfirmModal({ ...confirmModal, isOpen: false });
    } finally {
      setActionLoading(null);
    }
  };

  const getModalContent = () => {
    if (confirmModal.type === 'role') {
      const newRole = confirmModal.currentValue === 'USER' ? 'ADMIN' : 'USER';
      return {
        title: 'Изменить роль пользователя',
        message: `Вы уверены, что хотите изменить роль пользователя @${confirmModal.username} на ${newRole}?`,
        confirmText: 'Изменить роль',
        type: 'warning' as const
      };
    } else if (confirmModal.type === 'status') {
      const newStatus = confirmModal.currentValue === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
      return {
        title: newStatus === 'BANNED' ? 'Заблокировать пользователя' : 'Разблокировать пользователя',
        message: `Вы уверены, что хотите ${newStatus === 'BANNED' ? 'заблокировать' : 'разблокировать'} пользователя @${confirmModal.username}?`,
        confirmText: newStatus === 'BANNED' ? 'Заблокировать' : 'Разблокировать',
        type: newStatus === 'BANNED' ? 'danger' as const : 'info' as const
      };
    } else {
      return {
        title: 'Удалить пользователя',
        message: `Вы уверены, что хотите удалить пользователя @${confirmModal.username}? Это действие необратимо!`,
        confirmText: 'Удалить',
        type: 'danger' as const
      };
    }
  };

  const modalContent = getModalContent();

  const getRoleBadge = (role: string) => {
    if (role === 'ADMIN') {
      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          theme === 'dark' ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-800'
        }`}>
          <Shield className="w-3 h-3 mr-1" />
          Админ
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-800'
      }`}>
        Пользователь
      </span>
    );
  };

  const getSubscriptionBadge = (subscription: string = 'FREE') => {
    const styles = {
      FREE: theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700',
      PREMIUM: theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700',
      PRO: theme === 'dark' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700',
    };
    const labels = { FREE: 'Free', PREMIUM: 'Premium', PRO: 'Pro' };
    return (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[subscription as keyof typeof styles] || styles.FREE}`}>
        {labels[subscription as keyof typeof labels] || subscription}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      ACTIVE: theme === 'dark' ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-800',
      BANNED: theme === 'dark' ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-800',
      SUSPENDED: theme === 'dark' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-800'
    };

    const labels = {
      ACTIVE: 'Активен',
      BANNED: 'Заблокирован',
      SUSPENDED: 'Приостановлен'
    };

    return (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  if (users.length === 0) {
    return (
      <div className={`rounded-lg shadow p-8 text-center ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>
          Пользователи не найдены
        </p>
      </div>
    );
  }

  return (
    <>
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={handleConfirm}
        title={modalContent.title}
        message={modalContent.message}
        confirmText={modalContent.confirmText}
        type={modalContent.type}
        loading={actionLoading === confirmModal.userId}
      />

      <div className={`rounded-lg shadow overflow-hidden ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
      <div className="overflow-x-auto">
        <table className={`min-w-full divide-y ${
          theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'
        }`}>
          <thead className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}>
            <tr>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Пользователь
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Email
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Роль
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Статус
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Подписка
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Дата регистрации
              </th>
              <th className={`px-6 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Действия
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${
            theme === 'dark' ? 'bg-gray-800 divide-gray-700' : 'bg-white divide-gray-200'
          }`}>
            {users.map((user) => (
              <tr key={user.id} className={theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.username}
                        className="h-10 w-10 rounded-full"
                      />
                    ) : (
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
                      }`}>
                        <UserIcon className={`h-5 w-5 ${
                          theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                        }`} />
                      </div>
                    )}
                    <div className="ml-4">
                      <div className={`text-sm font-medium ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                      }`}>
                        {user.displayName || user.username}
                      </div>
                      <div className={`text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                      }`}>@{user.username}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`text-sm ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                  }`}>{user.email || '—'}</div>
                  {user.emailVerified && (
                    <span className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                      ✓ подтверждён
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getRoleBadge(user.role)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(user.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getSubscriptionBadge(user.subscriptionStatus)}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {new Date(user.createdAt).toLocaleDateString('ru-RU')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      to={`/admin/users/${user.id}`}
                      className={theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-900'}
                      title="Просмотр"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleRoleChange(user.id, user.role, user.username)}
                      disabled={actionLoading === user.id}
                      className={`disabled:opacity-50 ${
                        theme === 'dark' ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-900'
                      }`}
                      title="Изменить роль"
                    >
                      <Shield className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleStatusChange(user.id, user.status, user.username)}
                      disabled={actionLoading === user.id}
                      className={`disabled:opacity-50 ${
                        theme === 'dark' ? 'text-orange-400 hover:text-orange-300' : 'text-orange-600 hover:text-orange-900'
                      }`}
                      title={user.status === 'ACTIVE' ? 'Заблокировать' : 'Разблокировать'}
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                    {user.role !== 'ADMIN' && (
                      <button
                        onClick={() => handleDelete(user.id, user.username)}
                        disabled={actionLoading === user.id}
                        className={`disabled:opacity-50 ${
                          theme === 'dark' ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-900'
                        }`}
                        title="Удалить"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
}
