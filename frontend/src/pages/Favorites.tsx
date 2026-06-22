import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Trash2, Crown, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { favoritesService, Favorite, FavoriteStats } from '@/services/favoritesService';

export default function Favorites() {
  const { isAuthenticated, token, user } = useAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [stats, setStats] = useState<FavoriteStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate('/login');
      return;
    }

    loadFavorites();
    loadStats();
  }, [isAuthenticated, token]);

  const loadFavorites = async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await favoritesService.getFavorites(token);
      if (response.success) {
        setFavorites(response.data);
      }
    } catch (err: any) {
      console.error('Error loading favorites:', err);
      setError('Ошибка при загрузке избранного');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    if (!token) return;

    try {
      const response = await favoritesService.getStats(token);
      if (response.success) {
        setStats(response.data);
      }
    } catch (err: any) {
      console.error('Error loading stats:', err);
    }
  };

  const handleRemove = async (favoriteId: string) => {
    if (!token) return;

    try {
      await favoritesService.removeFavorite(favoriteId, token);
      setFavorites(favorites.filter((f) => f.id !== favoriteId));
      loadStats(); // Обновляем статистику
    } catch (err: any) {
      console.error('Error removing favorite:', err);
      setError('Ошибка при удалении из избранного');
    }
  };

  const getCategoryPath = (category: string) => {
    const categoryMap: Record<string, string> = {
      calculators: '/calculators',
      converters: '/converters',
      text: '/text',
      time: '/time',
      health: '/health',
      internet: '/internet',
      programming: '/programming',
      reference: '/reference',
      tests: '/tests',
      education: '/education',
      files: '/files',
    };
    return categoryMap[category] || '/';
  };

  const getCategoryName = (category: string) => {
    const categoryNames: Record<string, string> = {
      calculators: 'Калькуляторы',
      converters: 'Конвертеры',
      text: 'Текст',
      time: 'Время',
      health: 'Здоровье',
      internet: 'Интернет',
      programming: 'Программирование',
      reference: 'Справочники',
      tests: 'Тесты',
      education: 'Образование',
      files: 'Файлы',
    };
    return categoryNames[category] || category;
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-12 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Star className="w-8 h-8 text-yellow-500 fill-current" />
              <h1 className={`text-3xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Избранные инструменты
              </h1>
            </div>
            <Link
              to="/profile"
              className={theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}
            >
              Назад к профилю
            </Link>
          </div>

          {/* Stats */}
          {stats && (
            <div className={`rounded-xl p-4 shadow ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    Использовано избранных
                  </p>
                  <p className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {stats.count} / {stats.limit === 'unlimited' ? '∞' : stats.limit}
                  </p>
                </div>
                {stats.subscriptionStatus === 'FREE' && (
                  <Link
                    to="/subscription"
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    <Crown className="w-4 h-4" />
                    <span>Улучшить</span>
                  </Link>
                )}
              </div>
              {stats.limit !== 'unlimited' && stats.count >= stats.limit && (
                <div className={`mt-3 flex items-start space-x-2 text-sm ${
                  theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                }`}>
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <p>
                    Достигнут лимит избранных инструментов. Улучшите подписку для добавления большего количества.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className={`mb-6 px-4 py-3 rounded-xl border ${
            theme === 'dark' 
              ? 'bg-red-900/20 border-red-800 text-red-400' 
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            {error}
          </div>
        )}

        {/* Favorites List */}
        {favorites.length === 0 ? (
          <div className={`rounded-xl p-12 text-center shadow ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <Star className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-300'
            }`} />
            <h2 className={`text-xl font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Нет избранных инструментов
            </h2>
            <p className={`mb-6 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Добавьте инструменты в избранное для быстрого доступа
            </p>
            <Link
              to="/"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
            >
              Перейти к инструментам
            </Link>
          </div>
        ) : (
          <div className={`grid gap-4`}>
            {favorites.map((favorite) => (
              <div
                key={favorite.id}
                className={`rounded-xl p-6 shadow hover:shadow-md transition-shadow ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Link
                        to={`${getCategoryPath(favorite.category)}`}
                        className={`text-lg font-semibold hover:text-blue-600 ${
                          theme === 'dark' 
                            ? 'text-white hover:text-blue-400' 
                            : 'text-gray-900 hover:text-blue-600'
                        }`}
                      >
                        {favorite.toolName}
                      </Link>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        theme === 'dark'
                          ? 'bg-gray-700 text-gray-400'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {getCategoryName(favorite.category)}
                      </span>
                    </div>
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      Добавлено {new Date(favorite.createdAt).toLocaleDateString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemove(favorite.id)}
                    className={`ml-4 p-2 rounded-xl transition-colors ${
                      theme === 'dark'
                        ? 'text-red-400 hover:bg-red-900/20'
                        : 'text-red-600 hover:bg-red-50'
                    }`}
                    title="Удалить из избранного"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
