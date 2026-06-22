import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { userService } from '@/services/userService';
import { authService } from '@/services/authService';
import { User, Mail, Calendar, Shield, Crown, Camera, LogOut, CheckCircle, AlertCircle, Edit2, Star } from 'lucide-react';
import { API_URL } from '@/lib/apiUrl';

export default function Profile() {
  const navigate = useNavigate();
  const { user, token, logout, updateUser } = useAuthStore();
  const { theme } = useThemeStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
    } else {
      setFormData({
        displayName: user.displayName || '',
        email: user.email || '',
      });
    }
  }, [user, token, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(null);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    if (!token) return;

    setSaving(true);
    setMessage(null);

    try {
      const response = await userService.updateProfile(
        {
          displayName: formData.displayName || undefined,
          email: formData.email || undefined,
        },
        token
      );

      if (response.success && response.data) {
        updateUser(response.data);
        setEditing(false);
        setMessage({ type: 'success', text: 'Профиль успешно обновлен' });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.error?.message || 'Ошибка при обновлении профиля',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setFormData({
      displayName: user?.displayName || '',
      email: user?.email || '',
    });
    setMessage(null);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    // Validate file
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage({ type: 'error', text: 'Разрешены только JPEG, PNG и WebP изображения' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Размер файла не должен превышать 5MB' });
      return;
    }

    setUploadingAvatar(true);
    setMessage(null);

    try {
      const response = await userService.uploadAvatar(file, token);

      if (response.success && response.data) {
        updateUser({ avatar: response.data.avatar });
        setMessage({ type: 'success', text: 'Аватар успешно загружен' });
      }
    } catch (err: any) {
      setMessage({ 
        type: 'error', 
        text: err.error?.message || 'Ошибка при загрузке аватара' 
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await authService.logout(token);
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      logout();
      navigate('/login');
    }
  };

  if (!user) {
    return null;
  }

  const avatarUrl = user.avatar?.startsWith('http') 
    ? user.avatar 
    : user.avatar 
    ? `${API_URL}${user.avatar}` 
    : null;

  return (
    <div className={`min-h-screen py-12 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="max-w-3xl mx-auto">
        <div className={`rounded-xl shadow-lg overflow-hidden ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          {/* Header */}
          <div className={`px-8 py-8 border-b ${
            theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center overflow-hidden border-4 shadow-lg ${
                  theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-white'
                }`}>
                  {avatarUrl ? (
                    <img 
                      src={avatarUrl} 
                      alt={user.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-gray-400" />
                  )}
                </div>
                <button
                  onClick={handleAvatarClick}
                  disabled={uploadingAvatar}
                  className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-2 shadow-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
              <div className="flex-1">
                <h1 className={`text-3xl font-bold mb-1 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {user.displayName || user.username}
                </h1>
                <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                  @{user.username}
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            {message && (
              <div className={`mb-6 px-4 py-3 rounded-xl flex items-center space-x-2 border ${
                message.type === 'success' 
                  ? theme === 'dark'
                    ? 'bg-green-900/20 border-green-800 text-green-400'
                    : 'bg-green-50 border-green-200 text-green-700'
                  : theme === 'dark'
                    ? 'bg-red-900/20 border-red-800 text-red-400'
                    : 'bg-red-50 border-red-200 text-red-700'
              }`}>
                {message.type === 'success' ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <AlertCircle className="w-5 h-5" />
                )}
                <span className="text-sm">{message.text}</span>
              </div>
            )}

            {/* Profile Info */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className={`text-xl font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Информация профиля
                </h2>
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Редактировать</span>
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleCancel}
                      disabled={saving}
                      className={`px-4 py-2 rounded-xl transition-colors disabled:opacity-50 ${
                        theme === 'dark'
                          ? 'text-gray-300 hover:bg-gray-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      {saving ? 'Сохранение...' : 'Сохранить'}
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Отображаемое имя
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="displayName"
                      value={formData.displayName}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Ваше имя"
                      className={`w-full pl-10 pr-4 py-2 border rounded-xl ${editing ? (theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-white text-gray-900') : (theme === 'dark' ? 'border-gray-600 bg-gray-800 text-gray-400 cursor-not-allowed' : 'border-gray-300 bg-gray-50 text-gray-500 cursor-not-allowed')}`}
                    />
                  </div>
                  <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Это имя будет отображаться в вашем профиле
                    {user.displayNameLastChanged && (() => {
                      const lastChanged = new Date(user.displayNameLastChanged);
                      const nextChangeDate = new Date(lastChanged);
                      nextChangeDate.setDate(nextChangeDate.getDate() + 14);
                      const now = new Date();
                      
                      if (now < nextChangeDate) {
                        return ` • Следующее изменение: ${nextChangeDate.toLocaleDateString('ru-RU')}`;
                      }
                      return '';
                    })()}
                  </p>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Имя пользователя (системное)
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={user?.username || ''}
                      disabled={true}
                      className={`w-full pl-10 pr-4 py-2 border rounded-xl cursor-not-allowed ${theme === 'dark' ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-50 text-gray-500'}`}
                    />
                  </div>
                  <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Системное имя нельзя изменить
                  </p>
                </div>

                {user.telegramUsername && (
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Telegram
                    </label>
                    <div className="relative">
                      <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/>
                      </svg>
                      <input
                        type="text"
                        value={`@${user.telegramUsername}`}
                        disabled={true}
                        className={`w-full pl-10 pr-4 py-2 border rounded-xl cursor-not-allowed ${theme === 'dark' ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-50 text-gray-500'}`}
                      />
                    </div>
                  </div>
                )}

                {user.googleEmail && (
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Google
                    </label>
                    <div className="relative">
                      <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <input
                        type="text"
                        value={user.googleEmail}
                        disabled={true}
                        className={`w-full pl-10 pr-4 py-2 border rounded-xl cursor-not-allowed ${theme === 'dark' ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-50 text-gray-500'}`}
                      />
                    </div>
                  </div>
                )}

                {user.githubUsername && (
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      GitHub
                    </label>
                    <div className="relative">
                      <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                      <input
                        type="text"
                        value={`@${user.githubUsername}`}
                        disabled={true}
                        className={`w-full pl-10 pr-4 py-2 border rounded-xl cursor-not-allowed ${theme === 'dark' ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-50 text-gray-500'}`}
                      />
                    </div>
                  </div>
                )}

                {user?.email && (
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        disabled={true}
                        className={`w-full pl-10 pr-4 py-2 border rounded-xl cursor-not-allowed ${theme === 'dark' ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-50 text-gray-500'}`}
                      />
                    </div>
                    <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Email нельзя изменить
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Account Details */}
            <div className={`border-t pt-8 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
              <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Детали аккаунта
              </h2>

              <div className="space-y-3">
                <div className={`flex items-center justify-between py-3 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-gray-400" />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>Роль</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${user.role === 'ADMIN' ? (theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700') : (theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700')}`}>
                    {user.role === 'ADMIN' ? 'Администратор' : 'Пользователь'}
                  </span>
                </div>

                <div className={`flex items-center justify-between py-3 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <Crown className="w-5 h-5 text-gray-400" />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>Подписка</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${user.subscriptionStatus === 'PRO' ? (theme === 'dark' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700') : user.subscriptionStatus === 'PREMIUM' ? (theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700') : (theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700')}`}>
                      {user.subscriptionStatus === 'PRO' ? 'Pro' : user.subscriptionStatus === 'PREMIUM' ? 'Premium' : 'Бесплатная'}
                    </span>
                    {user.subscriptionStatus === 'FREE' && (
                      <button
                        onClick={() => navigate('/subscription')}
                        className={`text-sm font-medium px-3 py-1 rounded-lg transition-colors ${theme === 'dark' ? 'text-blue-400 hover:bg-blue-900/20' : 'text-blue-600 hover:bg-blue-50'}`}
                      >
                        Улучшить
                      </button>
                    )}
                  </div>
                </div>

                <div className={`flex items-center justify-between py-3 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>Избранные инструменты</span>
                  </div>
                  <button
                    onClick={() => navigate('/favorites')}
                    className={`text-sm font-medium ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                  >
                    Посмотреть
                  </button>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>Дата регистрации</span>
                  </div>
                  <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                    {user.createdAt && !isNaN(new Date(user.createdAt).getTime())
                      ? new Date(user.createdAt).toLocaleDateString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })
                      : 'Не указана'}
                  </span>
                </div>
              </div>
            </div>

            {/* Logout */}
            <div className={`border-t pt-8 mt-8 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
              <button
                onClick={handleLogout}
                className={`w-full py-2 px-4 rounded-xl transition-colors font-medium flex items-center justify-center ${theme === 'dark' ? 'bg-red-900/20 text-red-400 hover:bg-red-900/30' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Выйти из аккаунта
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
