import { Filter, X } from 'lucide-react'
import { useThemeStore } from '@/stores/useThemeStore'

interface LogsFiltersProps {
  action: string
  startDate: string
  endDate: string
  onActionChange: (value: string) => void
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onReset: () => void
}

const ACTION_OPTIONS = [
  { value: '', label: 'Все действия' },
  { value: 'UPDATE_USER_ROLE', label: 'Изменение роли' },
  { value: 'UPDATE_USER_STATUS', label: 'Изменение статуса' },
  { value: 'UPDATE_USER_SUBSCRIPTION', label: 'Изменение подписки' },
  { value: 'DELETE_USER', label: 'Удаление пользователя' },
  { value: 'CREATE_CATEGORY', label: 'Создание категории' },
  { value: 'UPDATE_CATEGORY', label: 'Обновление категории' },
  { value: 'DELETE_CATEGORY', label: 'Удаление категории' },
  { value: 'CREATE_TOOL', label: 'Создание инструмента' },
  { value: 'UPDATE_TOOL', label: 'Обновление инструмента' },
  { value: 'DELETE_TOOL', label: 'Удаление инструмента' },
]

export default function LogsFilters({
  action,
  startDate,
  endDate,
  onActionChange,
  onStartDateChange,
  onEndDateChange,
  onReset
}: LogsFiltersProps) {
  const { theme } = useThemeStore()
  const hasFilters = action || startDate || endDate

  const inputClass = `block w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
    theme === 'dark'
      ? 'bg-gray-700 border-gray-600 text-gray-200'
      : 'bg-white border-gray-300 text-gray-900'
  }`

  return (
    <div className={`rounded-lg shadow p-4 ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-white'
    }`}>
      <div className="flex items-center gap-2 mb-4">
        <Filter className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
        <span className={`text-sm font-medium ${
          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
        }`}>
          Фильтры
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className={`block text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Действие
          </label>
          <select value={action} onChange={(e) => onActionChange(e.target.value)} className={inputClass}>
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            С даты
          </label>
          <input type="date" value={startDate} onChange={(e) => onStartDateChange(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            По дату
          </label>
          <input type="date" value={endDate} onChange={(e) => onEndDateChange(e.target.value)} className={inputClass} />
        </div>
      </div>

      {hasFilters && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={onReset}
            className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-colors ${
              theme === 'dark'
                ? 'text-gray-300 hover:text-gray-100 hover:bg-gray-700'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <X className="w-4 h-4" />
            Сбросить фильтры
          </button>
        </div>
      )}
    </div>
  )
}
