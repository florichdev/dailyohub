import { Link } from 'react-router-dom'
import { Calculator } from 'lucide-react'
import { useThemeStore } from '@/stores/useThemeStore'

interface ActivityItem {
  id: string
  toolName: string
  toolType: string
  createdAt: string
  user?: {
    id: string
    username: string
    displayName: string | null
  }
}

interface AdminActivityFeedProps {
  items: ActivityItem[]
  loading?: boolean
}

export default function AdminActivityFeed({ items, loading }: AdminActivityFeedProps) {
  const { theme } = useThemeStore()

  return (
    <div className={`rounded-lg shadow p-6 ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-white'
    }`}>
      <h2 className={`text-lg font-semibold mb-4 ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Последняя активность
      </h2>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : items.length === 0 ? (
        <p className={`text-center py-8 text-sm ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          Активность пока отсутствует
        </p>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-3 p-3 rounded-lg ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${
                theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
              }`}>
                <Calculator className={`w-4 h-4 ${
                  theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {item.toolName}
                </p>
                {item.user && (
                  <Link
                    to={`/admin/users/${item.user.id}`}
                    className={`text-xs hover:underline ${
                      theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                    }`}
                  >
                    @{item.user.username}
                  </Link>
                )}
              </div>
              <span className={`text-xs whitespace-nowrap ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {new Date(item.createdAt).toLocaleString('ru-RU', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
