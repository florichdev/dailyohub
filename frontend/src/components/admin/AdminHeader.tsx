import { LogOut, User, Menu, Sun, Moon } from 'lucide-react';
import { useAdminAuth } from '../../hooks/admin/useAdminAuth';
import { useThemeStore } from '@/stores/useThemeStore';

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const { admin, logout } = useAdminAuth();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className={`border-b px-4 md:px-6 py-4 ${
      theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-center justify-between gap-2">
        {/* Menu button для мобильных */}
        <button
          onClick={onMenuClick}
          className={`lg:hidden flex-shrink-0 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex-1 text-center lg:text-left min-w-0">
          <h2 className={`text-base md:text-xl font-semibold truncate ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Добро пожаловать, {admin?.displayName || admin?.username}
          </h2>
          <p className={`text-xs md:text-sm mt-1 hidden sm:block ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Управление платформой DailyoHub
          </p>
        </div>

        <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
          {/* Admin Info */}
          <div className="hidden md:flex items-center gap-3">
            {admin?.avatar ? (
              <img
                src={admin.avatar}
                alt={admin.username}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600'
              }`}>
                <User className="w-5 h-5" />
              </div>
            )}
            <div className="text-right">
              <p className={`text-sm font-medium ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {admin?.username}
              </p>
              <p className={`text-xs ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {admin?.role}
              </p>
            </div>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${
              theme === 'dark' 
                ? 'text-gray-300 hover:text-white hover:bg-gray-700' 
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
            }`}
            title={theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Logout Button */}
          <button
            onClick={logout}
            className={`flex items-center gap-2 px-3 md:px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              theme === 'dark'
                ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Выйти</span>
          </button>
        </div>
      </div>
    </header>
  );
}
