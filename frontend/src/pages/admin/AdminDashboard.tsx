import { Link } from 'react-router-dom'
import { useAdminStats } from '../../hooks/admin/useAdminStats'
import { useAdminDashboard } from '../../hooks/admin/useAdminDashboard'
import AdminStats from '../../components/admin/AdminStats'
import AdminRegistrationChart from '../../components/admin/AdminRegistrationChart'
import AdminActivityFeed from '../../components/admin/AdminActivityFeed'
import { AlertCircle, RefreshCw, BarChart3 } from 'lucide-react'
import { useThemeStore } from '@/stores/useThemeStore'

export default function AdminDashboard() {
  const { stats, loading, error, refetch } = useAdminStats()
  const {
    registrations,
    regPeriod,
    regTotal,
    regLoading,
    activity,
    activityLoading,
    setRegPeriod,
    refetchActivity
  } = useAdminDashboard()
  const { theme } = useThemeStore()

  const handleRefresh = () => {
    refetch()
    refetchActivity()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className={`rounded-lg p-4 flex items-start gap-3 border ${
        theme === 'dark' ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'
      }`}>
        <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
          theme === 'dark' ? 'text-red-400' : 'text-red-600'
        }`} />
        <div className="flex-1">
          <p className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-800'}`}>{error}</p>
          <button onClick={handleRefresh} className={`mt-2 text-sm font-medium ${
            theme === 'dark' ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
          }`}>
            Попробовать снова
          </button>
        </div>
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Панель управления
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Обзор статистики платформы
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors w-full sm:w-auto justify-center ${
            theme === 'dark'
              ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          <RefreshCw className="w-4 h-4" />
          Обновить
        </button>
      </div>

      <AdminStats stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminRegistrationChart
          data={registrations}
          period={regPeriod}
          total={regTotal}
          onPeriodChange={setRegPeriod}
          loading={regLoading}
        />
        <AdminActivityFeed items={activity} loading={activityLoading} />
      </div>

      {stats.popularTools && stats.popularTools.length > 0 && (
        <div className={`rounded-lg shadow p-6 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className={`w-5 h-5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
            <h2 className={`text-lg font-semibold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Популярные инструменты
            </h2>
          </div>
          <div className="space-y-3">
            {stats.popularTools.map((tool: { name: string; count: number }, i: number) => {
              const max = stats.popularTools[0].count
              return (
                <div key={tool.name} className="flex items-center gap-3">
                  <span className={`text-sm font-medium w-5 ${
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className={`text-sm ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                      }`}>
                        {tool.name}
                      </span>
                      <span className={`text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {tool.count}
                      </span>
                    </div>
                    <div className={`h-2 rounded-full overflow-hidden ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                    }`}>
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(tool.count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {stats.recentUsers && stats.recentUsers.length > 0 && (
        <div className={`rounded-lg shadow p-6 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-lg font-semibold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Последние регистрации
            </h2>
            <Link
              to="/admin/users"
              className={`text-sm font-medium ${
                theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              Все пользователи →
            </Link>
          </div>
          <div className="space-y-3">
            {stats.recentUsers.map((user: any) => (
              <Link
                key={user.id}
                to={`/admin/users/${user.id}`}
                className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                  theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
                    }`}>
                      <span className={`font-medium ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        {user.username[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <p className={`font-medium ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {user.displayName || user.username}
                    </p>
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      @{user.username}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                    user.role === 'ADMIN'
                      ? theme === 'dark' ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-700'
                      : theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {user.role}
                  </span>
                  <p className={`text-xs mt-1 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {new Date(user.createdAt).toLocaleDateString('ru-RU')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
