import type { ComponentType } from 'react'
import {
  Users, UserCheck, UserX, Calculator, Heart,
  CreditCard, TrendingUp, Mail, Crown, Zap, Star
} from 'lucide-react'
import { useThemeStore } from '@/stores/useThemeStore'

interface DashboardStats {
  users: {
    total: number
    active: number
    banned: number
    admins: number
    verified: number
  }
  activity: {
    totalCalculations: number
    totalFavorites: number
  }
  transactions: {
    total: number
    successful: number
    test: number
    revenue: number
  }
  subscriptions?: {
    free: number
    premium: number
    pro: number
  }
}

interface StatsProps {
  stats: DashboardStats
}

export default function AdminStats({ stats }: StatsProps) {
  const { theme } = useThemeStore()

  const Card = ({
    name,
    value,
    Icon,
    colors
  }: {
    name: string
    value: number | string
    Icon: ComponentType<{ className?: string }>
    colors: { bg: string; text: string }
  }) => (
    <div className={`rounded-lg shadow p-5 ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-white'
    }`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm font-medium ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {name}
          </p>
          <p className={`text-2xl font-bold mt-1 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            {typeof value === 'number' ? value.toLocaleString('ru-RU') : value}
          </p>
        </div>
        <div className={`${colors.bg} p-3 rounded-lg`}>
          <Icon className={`w-5 h-5 ${colors.text}`} />
        </div>
      </div>
    </div>
  )

  const statCards = [
    { name: 'Пользователей', value: stats.users.total, icon: Users, bg: theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-50', text: theme === 'dark' ? 'text-blue-400' : 'text-blue-600' },
    { name: 'Активных', value: stats.users.active, icon: UserCheck, bg: theme === 'dark' ? 'bg-green-900/30' : 'bg-green-50', text: theme === 'dark' ? 'text-green-400' : 'text-green-600' },
    { name: 'Заблокировано', value: stats.users.banned, icon: UserX, bg: theme === 'dark' ? 'bg-red-900/30' : 'bg-red-50', text: theme === 'dark' ? 'text-red-400' : 'text-red-600' },
    { name: 'Подтверждён email', value: stats.users.verified, icon: Mail, bg: theme === 'dark' ? 'bg-cyan-900/30' : 'bg-cyan-50', text: theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600' },
    { name: 'Расчётов', value: stats.activity.totalCalculations, icon: Calculator, bg: theme === 'dark' ? 'bg-indigo-900/30' : 'bg-indigo-50', text: theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600' },
    { name: 'В избранном', value: stats.activity.totalFavorites, icon: Heart, bg: theme === 'dark' ? 'bg-pink-900/30' : 'bg-pink-50', text: theme === 'dark' ? 'text-pink-400' : 'text-pink-600' },
    { name: 'Платежей', value: stats.transactions.successful, icon: CreditCard, bg: theme === 'dark' ? 'bg-emerald-900/30' : 'bg-emerald-50', text: theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600' },
    { name: 'Доход', value: `${stats.transactions.revenue.toLocaleString('ru-RU')} ₽`, icon: TrendingUp, bg: theme === 'dark' ? 'bg-yellow-900/30' : 'bg-yellow-50', text: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Card key={s.name} name={s.name} value={s.value} Icon={s.icon} colors={{ bg: s.bg, text: s.text }} />
        ))}
      </div>

      {stats.subscriptions && (
        <div className={`rounded-lg shadow p-5 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          <h3 className={`text-sm font-semibold mb-4 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Распределение подписок
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Free', value: stats.subscriptions.free, icon: Star, color: 'text-green-500' },
              { label: 'Premium', value: stats.subscriptions.premium, icon: Zap, color: 'text-blue-500' },
              { label: 'Pro', value: stats.subscriptions.pro, icon: Crown, color: 'text-yellow-500' },
            ].map((sub) => (
              <div key={sub.label} className={`text-center p-4 rounded-lg ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <sub.icon className={`w-6 h-6 mx-auto mb-2 ${sub.color}`} />
                <p className={`text-2xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {sub.value}
                </p>
                <p className={`text-xs mt-1 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {sub.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
