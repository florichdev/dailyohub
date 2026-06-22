import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Crown, X, ChevronLeft, ChevronRight, FolderOpen, Wrench } from 'lucide-react';
import clsx from 'clsx';
import { useThemeStore } from '@/stores/useThemeStore';

const navigation = [
  { name: 'Панель управления', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Пользователи', href: '/admin/users', icon: Users },
  { name: 'Подписки', href: '/admin/subscriptions', icon: Crown },
  { name: 'Категории', href: '/admin/categories', icon: FolderOpen },
  { name: 'Инструменты', href: '/admin/tools', icon: Wrench },
  { name: 'Логи', href: '/admin/logs', icon: FileText },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function AdminSidebar({ isOpen, onClose, isCollapsed, onToggleCollapse }: AdminSidebarProps) {
  const { theme } = useThemeStore();
  
  return (
    <>
      {/* Overlay для мобильных */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={clsx(
          'fixed lg:static inset-y-0 left-0 z-50 min-h-screen flex flex-col transition-all duration-300 ease-in-out',
          theme === 'dark' ? 'bg-gray-900' : 'bg-gray-800',
          isCollapsed ? 'w-20' : 'w-64',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Close button для мобильных */}
        <div className={`lg:hidden p-4 flex justify-end border-b ${
          theme === 'dark' ? 'border-gray-800' : 'border-gray-700'
        }`}>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Collapse button для десктопа */}
        <div className={`hidden lg:flex justify-end p-4 border-b ${
          theme === 'dark' ? 'border-gray-800' : 'border-gray-700'
        }`}>
          <button
            onClick={onToggleCollapse}
            className="text-gray-400 hover:text-white transition-colors"
            title={isCollapsed ? 'Развернуть' : 'Свернуть'}
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-600 text-white'
                    : theme === 'dark'
                    ? 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                  isCollapsed && 'justify-center'
                )
              }
              title={isCollapsed ? item.name : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {!isCollapsed && (
          <div className={`p-4 border-t ${
            theme === 'dark' ? 'border-gray-800' : 'border-gray-700'
          }`}>
            <p className="text-xs text-gray-500 text-center">
              © 2026 DailyoHub
            </p>
          </div>
        )}
      </div>
    </>
  );
}
