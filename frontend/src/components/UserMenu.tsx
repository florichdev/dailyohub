import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, LogOut, Settings, ChevronDown, Star, History } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useThemeStore } from '@/stores/useThemeStore'
import { API_URL } from '@/lib/apiUrl'

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const { user, logout } = useAuthStore()
  const { theme } = useThemeStore()
  const navigate = useNavigate()

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await logout()
    setIsOpen(false)
    navigate('/')
  }

  if (!user) return null

  const avatarUrl = user.avatar?.startsWith('http') 
    ? user.avatar 
    : user.avatar 
    ? `${API_URL}${user.avatar}` 
    : null

  // Определяем цвет рамки в зависимости от подписки
  const getBorderClass = () => {
    if (user.subscriptionStatus === 'PRO') {
      return 'ring-2 ring-yellow-500';
    } else if (user.subscriptionStatus === 'PREMIUM') {
      return 'ring-2 ring-blue-500';
    }
    return '';
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-colors ${getBorderClass()} ${
          theme === 'dark'
            ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
        }`}
      >
        <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user.username}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback если изображение не загрузилось
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = '<div class="w-full h-full bg-gray-300 flex items-center justify-center"><svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg></div>';
              }}
            />
          ) : (
            <div className="w-full h-full bg-gray-300 flex items-center justify-center">
              <User className="w-4 h-4 text-gray-600" />
            </div>
          )}
        </div>
        <span className="text-sm font-medium hidden sm:inline truncate max-w-[100px]">{user.displayName || user.username}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className={`absolute right-0 mt-2 w-48 rounded-xl shadow-lg border py-2 z-50 ${
          theme === 'dark'
            ? 'bg-gray-800 border-gray-700'
            : 'bg-white border-gray-200'
        }`}>
          <Link
            to="/profile"
            className={`flex items-center space-x-2 px-4 py-2 transition-colors ${
              theme === 'dark'
                ? 'text-gray-300 hover:bg-gray-700 hover:text-gray-100'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
            onClick={() => setIsOpen(false)}
          >
            <Settings className="w-4 h-4" />
            <span>Профиль</span>
          </Link>
          <Link
            to="/favorites"
            className={`flex items-center space-x-2 px-4 py-2 transition-colors ${
              theme === 'dark'
                ? 'text-gray-300 hover:bg-gray-700 hover:text-gray-100'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
            onClick={() => setIsOpen(false)}
          >
            <Star className="w-4 h-4" />
            <span>Избранное</span>
          </Link>
          <Link
            to="/history"
            className={`flex items-center space-x-2 px-4 py-2 transition-colors ${
              theme === 'dark'
                ? 'text-gray-300 hover:bg-gray-700 hover:text-gray-100'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
            onClick={() => setIsOpen(false)}
          >
            <History className="w-4 h-4" />
            <span>История</span>
          </Link>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center space-x-2 px-4 py-2 transition-colors ${
              theme === 'dark'
                ? 'text-red-400 hover:bg-gray-700'
                : 'text-red-600 hover:bg-gray-50'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>Выйти</span>
          </button>
        </div>
      )}
    </div>
  )
}
