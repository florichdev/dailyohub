import { Search, X } from 'lucide-react';
import { useThemeStore } from '@/stores/useThemeStore';

interface UserFiltersProps {
  search: string;
  role: string;
  status: string;
  subscriptionStatus: string;
  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSubscriptionChange: (value: string) => void;
  onReset: () => void;
}

export default function UserFilters({
  search,
  role,
  status,
  subscriptionStatus,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onSubscriptionChange,
  onReset
}: UserFiltersProps) {
  const hasFilters = search || role || status || subscriptionStatus;
  const { theme } = useThemeStore();

  const selectClass = `block w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
    theme === 'dark'
      ? 'bg-gray-700 border-gray-600 text-gray-200'
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className={`rounded-lg shadow p-4 ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-white'
    }`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2">
          <label className={`block text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Поиск
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Имя, email, username..."
              className={`block w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-gray-200 placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
          </div>
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Роль
          </label>
          <select value={role} onChange={(e) => onRoleChange(e.target.value)} className={selectClass}>
            <option value="">Все</option>
            <option value="USER">Пользователь</option>
            <option value="ADMIN">Администратор</option>
          </select>
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Статус
          </label>
          <select value={status} onChange={(e) => onStatusChange(e.target.value)} className={selectClass}>
            <option value="">Все</option>
            <option value="ACTIVE">Активный</option>
            <option value="BANNED">Заблокирован</option>
            <option value="SUSPENDED">Приостановлен</option>
          </select>
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Подписка
          </label>
          <select value={subscriptionStatus} onChange={(e) => onSubscriptionChange(e.target.value)} className={selectClass}>
            <option value="">Все</option>
            <option value="FREE">Free</option>
            <option value="PREMIUM">Premium</option>
            <option value="PRO">Pro</option>
          </select>
        </div>
      </div>

      {hasFilters && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={onReset}
            className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-colors ${
              theme === 'dark'
                ? 'text-gray-300 hover:text-gray-100 hover:bg-gray-700'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <X className="w-4 h-4" />
            Сбросить фильтры
          </button>
        </div>
      )}
    </div>
  );
}
