import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { useThemeStore } from '@/stores/useThemeStore'

export default function NotFound() {
  const { theme } = useThemeStore()

  return (
    <div className="text-center py-16 px-4">
      <p className={`text-7xl font-bold mb-4 ${
        theme === 'dark' ? 'text-gray-700' : 'text-gray-200'
      }`}>
        404
      </p>
      <h1 className={`text-2xl font-bold mb-3 ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Страница не найдена
      </h1>
      <p className={`mb-8 max-w-md mx-auto ${
        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
      }`}>
        Запрашиваемая страница не существует или была перемещена
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
        >
          <Home className="w-4 h-4" />
          На главную
        </Link>
        <button
          onClick={() => window.history.back()}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl transition-colors ${
            theme === 'dark'
              ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад
        </button>
      </div>
    </div>
  )
}
