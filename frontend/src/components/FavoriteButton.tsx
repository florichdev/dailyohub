import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { favoritesService } from '@/services/favoritesService';
import { useNavigate } from 'react-router-dom';

interface FavoriteButtonProps {
  toolId: string;
  toolName: string;
  category: string;
  className?: string;
  showText?: boolean;
}

export default function FavoriteButton({
  toolId,
  toolName,
  category,
  className = '',
  showText = true,
}: FavoriteButtonProps) {
  const { isAuthenticated, token } = useAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isAuthenticated && token) {
      checkFavoriteStatus();
    }
  }, [isAuthenticated, token, toolId]);

  const checkFavoriteStatus = async () => {
    if (!token) return;

    try {
      const response = await favoritesService.checkFavorite(toolId, token);
      if (response.success) {
        setIsFavorite(response.data.isFavorite);
      }
    } catch (error) {
      console.error('Error checking favorite:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!token) return;

    setLoading(true);
    setMessage(null);

    try {
      if (isFavorite) {
        // Удалить из избранного
        await favoritesService.removeFavoriteByToolId(toolId, token);
        setIsFavorite(false);
        setMessage({ type: 'success', text: 'Удалено из избранного' });
      } else {
        // Добавить в избранное
        const response = await favoritesService.addFavorite(toolId, toolName, category, token);
        if (response.success) {
          setIsFavorite(true);
          setMessage({ type: 'success', text: response.message || 'Добавлено в избранное' });
        }
      }

      // Скрыть сообщение через 2 секунды
      setTimeout(() => setMessage(null), 2000);
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      const errorMessage = error.response?.data?.error?.message || 'Ошибка при изменении избранного';
      setMessage({ type: 'error', text: errorMessage });
      
      // Скрыть сообщение об ошибке через 3 секунды
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={handleToggleFavorite}
        disabled={loading}
        className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-colors disabled:opacity-50 ${
          isFavorite
            ? theme === 'dark'
              ? 'bg-yellow-900/30 text-yellow-400 hover:bg-yellow-900/50'
              : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
            : theme === 'dark'
            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        } ${className}`}
      >
        <Star
          className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`}
        />
        {showText && (
          <span className="font-medium">
            {loading ? 'Загрузка...' : isFavorite ? 'В избранном' : 'В избранное'}
          </span>
        )}
      </button>

      {/* Всплывающее сообщение */}
      {message && (
        <div
          className={`absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-4 py-2 rounded-xl shadow-lg text-sm whitespace-nowrap z-50 ${
            message.type === 'success'
              ? 'bg-green-600 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  );
}
