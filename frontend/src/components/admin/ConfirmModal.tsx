import { AlertTriangle, X } from 'lucide-react';
import { useThemeStore } from '@/stores/useThemeStore';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  loading?: boolean;
}

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Подтвердить',
  cancelText = 'Отмена',
  type = 'warning',
  loading = false
}: ConfirmModalProps) {
  const { theme } = useThemeStore();
  
  if (!isOpen) return null;

  const colors = {
    danger: {
      bg: theme === 'dark' ? 'bg-red-900/30' : 'bg-red-100',
      text: theme === 'dark' ? 'text-red-400' : 'text-red-600',
      button: 'bg-red-600 hover:bg-red-700'
    },
    warning: {
      bg: theme === 'dark' ? 'bg-yellow-900/30' : 'bg-yellow-100',
      text: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600',
      button: 'bg-yellow-600 hover:bg-yellow-700'
    },
    info: {
      bg: theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100',
      text: theme === 'dark' ? 'text-blue-400' : 'text-blue-600',
      button: 'bg-blue-600 hover:bg-blue-700'
    }
  };

  const color = colors[type];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className={`relative rounded-lg shadow-xl max-w-md w-full p-6 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          {/* Close button */}
          <button
            onClick={onClose}
            className={theme === 'dark' ? 'absolute top-4 right-4 text-gray-400 hover:text-gray-300' : 'absolute top-4 right-4 text-gray-400 hover:text-gray-600'}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon */}
          <div className={`${color.bg} w-12 h-12 rounded-full flex items-center justify-center mb-4`}>
            <AlertTriangle className={`w-6 h-6 ${color.text}`} />
          </div>

          {/* Content */}
          <h3 className={`text-lg font-semibold mb-2 ${
            theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
          }`}>
            {title}
          </h3>
          <p className={`mb-6 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {message}
          </p>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              disabled={loading}
              className={`px-4 py-2 text-sm font-medium border rounded-lg disabled:opacity-50 transition-colors ${
                theme === 'dark'
                  ? 'text-gray-300 bg-gray-700 border-gray-600 hover:bg-gray-600'
                  : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
              }`}
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${color.button} disabled:opacity-50 transition-colors`}
            >
              {loading ? 'Загрузка...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
