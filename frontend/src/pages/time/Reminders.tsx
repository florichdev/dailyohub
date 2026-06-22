import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Plus, Bell, Clock, Repeat, Volume2, VolumeX, Trash2, Edit3, Check, X, Calendar, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface Reminder {
  id: string
  title: string
  description: string
  datetime: string
  repeat: 'none' | 'daily' | 'weekly' | 'monthly'
  soundEnabled: boolean
  notificationEnabled: boolean
  isActive: boolean
  createdAt: string
  lastTriggered?: string
  category: string
  priority: 'low' | 'medium' | 'high'
}

interface ReminderTemplate {
  id: string
  title: string
  description: string
  icon: string
  category: string
  defaultTime: string
  repeat: Reminder['repeat']
}

const reminderTemplates: ReminderTemplate[] = [
  { id: 'water', title: 'Выпить воды', description: 'Напоминание о питьевом режиме', icon: '💧', category: 'health', defaultTime: '09:00', repeat: 'daily' },
  { id: 'exercise', title: 'Время тренировки', description: 'Ежедневная физическая активность', icon: '💪', category: 'health', defaultTime: '18:00', repeat: 'daily' },
  { id: 'medicine', title: 'Принять лекарство', description: 'Напоминание о приеме препаратов', icon: '💊', category: 'health', defaultTime: '08:00', repeat: 'daily' },
  { id: 'break', title: 'Перерыв в работе', description: 'Время отдохнуть от экрана', icon: '☕', category: 'work', defaultTime: '14:00', repeat: 'daily' },
  { id: 'meeting', title: 'Важная встреча', description: 'Напоминание о запланированной встрече', icon: '👥', category: 'work', defaultTime: '10:00', repeat: 'none' },
  { id: 'call', title: 'Позвонить', description: 'Не забыть сделать важный звонок', icon: '📞', category: 'personal', defaultTime: '16:00', repeat: 'none' },
  { id: 'birthday', title: 'День рождения', description: 'Поздравить с днем рождения', icon: '🎂', category: 'personal', defaultTime: '10:00', repeat: 'none' },
  { id: 'bills', title: 'Оплатить счета', description: 'Напоминание об оплате коммунальных услуг', icon: '💳', category: 'finance', defaultTime: '20:00', repeat: 'monthly' }
]

const categories = {
  health: { name: 'Здоровье', color: 'red', icon: '❤️' },
  work: { name: 'Работа', color: 'blue', icon: '💼' },
  personal: { name: 'Личное', color: 'green', icon: '🏠' },
  finance: { name: 'Финансы', color: 'yellow', icon: '💰' },
  other: { name: 'Другое', color: 'gray', icon: '📝' }
}

const repeatLabels = {
  none: 'Не повторять',
  daily: 'Ежедневно',
  weekly: 'Еженедельно',
  monthly: 'Ежемесячно'
}

export default function Reminders() {
  const { theme } = useThemeStore()
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [showAddReminder, setShowAddReminder] = useState(false)
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null)
  const [filter, setFilter] = useState({
    category: 'all',
    status: 'all',
    search: ''
  })
  const [newReminder, setNewReminder] = useState({
    title: '',
    description: '',
    datetime: '',
    repeat: 'none' as Reminder['repeat'],
    soundEnabled: true,
    notificationEnabled: true,
    category: 'personal',
    priority: 'medium' as Reminder['priority']
  })
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Загрузка данных из localStorage
  useEffect(() => {
    const savedReminders = localStorage.getItem('reminders-data')
    if (savedReminders) {
      setReminders(JSON.parse(savedReminders))
    }

    // Запрос разрешения на уведомления
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    // Создание аудио элемента
    audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT')
  }, [])

  // Сохранение напоминаний
  useEffect(() => {
    localStorage.setItem('reminders-data', JSON.stringify(reminders))
  }, [reminders])

  // Проверка напоминаний каждую минуту
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date()
      const currentTime = now.getTime()
      
      reminders.forEach(reminder => {
        if (!reminder.isActive) return
        
        const reminderTime = new Date(reminder.datetime).getTime()
        const timeDiff = Math.abs(currentTime - reminderTime)
        
        // Если прошло меньше минуты с момента напоминания
        if (timeDiff < 60000 && (!reminder.lastTriggered || 
            new Date(reminder.lastTriggered).toDateString() !== now.toDateString())) {
          
          triggerReminder(reminder)
          
          // Обновляем время последнего срабатывания
          setReminders(prev => prev.map(r => 
            r.id === reminder.id 
              ? { ...r, lastTriggered: now.toISOString() }
              : r
          ))
          
          // Планируем следующее напоминание если есть повтор
          if (reminder.repeat !== 'none') {
            scheduleNextReminder(reminder)
          }
        }
      })
    }

    intervalRef.current = setInterval(checkReminders, 60000) // Проверяем каждую минуту
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [reminders])

  const triggerReminder = (reminder: Reminder) => {
    // Звуковое уведомление
    if (reminder.soundEnabled && audioRef.current) {
      audioRef.current.play().catch(console.error)
    }

    // Браузерное уведомление
    if (reminder.notificationEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(reminder.title, {
        body: reminder.description,
        icon: '/favicon.ico',
        tag: reminder.id
      })
    }

    // Визуальное уведомление в интерфейсе
    showNotificationToast(reminder)
  }

  const showNotificationToast = (reminder: Reminder) => {
    // Создаем временное уведомление в интерфейсе
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm ${
      theme === 'dark' ? 'bg-gray-800 text-white border border-gray-700' : 'bg-white text-gray-900 border border-gray-200'
    }`
    toast.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="p-2 rounded-full bg-blue-100">
          <svg class="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>
          </svg>
        </div>
        <div class="flex-1">
          <h4 class="font-semibold">${reminder.title}</h4>
          <p class="text-sm opacity-75">${reminder.description}</p>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" class="text-gray-400 hover:text-gray-600">
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
          </svg>
        </button>
      </div>
    `
    
    document.body.appendChild(toast)
    
    // Автоматически убираем через 5 секунд
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove()
      }
    }, 5000)
  }

  const scheduleNextReminder = (reminder: Reminder) => {
    const currentDate = new Date(reminder.datetime)
    let nextDate = new Date(currentDate)
    
    switch (reminder.repeat) {
      case 'daily':
        nextDate.setDate(nextDate.getDate() + 1)
        break
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + 7)
        break
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1)
        break
    }
    
    setReminders(prev => prev.map(r => 
      r.id === reminder.id 
        ? { ...r, datetime: nextDate.toISOString().slice(0, 16) }
        : r
    ))
  }

  const addReminder = () => {
    if (newReminder.title.trim() && newReminder.datetime) {
      const reminder: Reminder = {
        id: Date.now().toString(),
        title: newReminder.title,
        description: newReminder.description,
        datetime: newReminder.datetime,
        repeat: newReminder.repeat,
        soundEnabled: newReminder.soundEnabled,
        notificationEnabled: newReminder.notificationEnabled,
        isActive: true,
        createdAt: new Date().toISOString(),
        category: newReminder.category,
        priority: newReminder.priority
      }
      
      setReminders(prev => [...prev, reminder])
      setNewReminder({
        title: '',
        description: '',
        datetime: '',
        repeat: 'none',
        soundEnabled: true,
        notificationEnabled: true,
        category: 'personal',
        priority: 'medium'
      })
      setShowAddReminder(false)
    }
  }

  const updateReminder = (id: string, updates: Partial<Reminder>) => {
    setReminders(prev => prev.map(reminder => 
      reminder.id === id ? { ...reminder, ...updates } : reminder
    ))
  }

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(reminder => reminder.id !== id))
  }

  const toggleReminder = (id: string) => {
    setReminders(prev => prev.map(reminder => 
      reminder.id === id ? { ...reminder, isActive: !reminder.isActive } : reminder
    ))
  }

  const useTemplate = (template: ReminderTemplate) => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const dateStr = tomorrow.toISOString().split('T')[0]
    
    setNewReminder({
      title: template.title,
      description: template.description,
      datetime: `${dateStr}T${template.defaultTime}`,
      repeat: template.repeat,
      soundEnabled: true,
      notificationEnabled: true,
      category: template.category,
      priority: 'medium'
    })
    setShowAddReminder(true)
  }

  const filteredReminders = reminders.filter(reminder => {
    if (filter.category !== 'all' && reminder.category !== filter.category) return false
    if (filter.status === 'active' && !reminder.isActive) return false
    if (filter.status === 'inactive' && reminder.isActive) return false
    if (filter.search && !reminder.title.toLowerCase().includes(filter.search.toLowerCase()) &&
        !reminder.description.toLowerCase().includes(filter.search.toLowerCase())) return false
    return true
  })

  const getUpcomingReminders = () => {
    const now = new Date()
    return reminders
      .filter(r => r.isActive && new Date(r.datetime) > now)
      .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
      .slice(0, 5)
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isOverdue = (reminder: Reminder) => {
    return reminder.isActive && new Date(reminder.datetime) < new Date()
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-purple-50 via-white to-pink-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/time" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-purple-400 hover:bg-gray-800'
              : 'text-purple-600 hover:bg-purple-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к инструментам времени
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Напоминания
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Система напоминаний с повторениями и уведомлениями
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="reminders"
              toolName="Напоминания"
              category="time"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Быстрые шаблоны */}
          <div className={`p-6 rounded-2xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <Tag className="w-6 h-6" />
              Шаблоны
            </h2>
            
            <div className="space-y-3">
              {reminderTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => useTemplate(template)}
                  className={`w-full p-4 rounded-lg border transition-colors text-left ${
                    theme === 'dark'
                      ? 'border-gray-600 hover:bg-gray-700'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{template.icon}</span>
                    <div className="flex-1">
                      <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {template.title}
                      </h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {template.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-1 rounded ${
                          theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {repeatLabels[template.repeat]}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setShowAddReminder(true)}
              className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Создать напоминание
            </button>
          </div>

          {/* Список напоминаний */}
          <div className="lg:col-span-2 space-y-6">
            {/* Фильтры */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <div className="flex flex-wrap items-center gap-4">
                <input
                  type="text"
                  placeholder="Поиск напоминаний..."
                  value={filter.search}
                  onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                  className={`flex-1 min-w-48 px-4 py-2 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                />
                
                <select
                  value={filter.category}
                  onChange={(e) => setFilter(prev => ({ ...prev, category: e.target.value }))}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                >
                  <option value="all">Все категории</option>
                  {Object.entries(categories).map(([key, cat]) => (
                    <option key={key} value={key}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
                
                <select
                  value={filter.status}
                  onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                >
                  <option value="all">Все статусы</option>
                  <option value="active">Активные</option>
                  <option value="inactive">Неактивные</option>
                </select>
              </div>
            </div>

            {/* Ближайшие напоминания */}
            {getUpcomingReminders().length > 0 && (
              <div className={`p-6 rounded-2xl shadow-lg ${
                theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
              }`}>
                <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  <Clock className="w-5 h-5" />
                  Ближайшие напоминания
                </h3>
                
                <div className="space-y-3">
                  {getUpcomingReminders().map(reminder => {
                    const category = categories[reminder.category as keyof typeof categories]
                    return (
                      <div key={reminder.id} className={`p-3 rounded-lg ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-lg">{category?.icon}</span>
                            <div>
                              <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                                {reminder.title}
                              </h4>
                              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                {formatDateTime(reminder.datetime)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {reminder.repeat !== 'none' && (
                              <Repeat className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                            )}
                            {reminder.soundEnabled ? (
                              <Volume2 className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                            ) : (
                              <VolumeX className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Все напоминания */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h3 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Все напоминания ({filteredReminders.length})
              </h3>
              
              <div className="space-y-4">
                {filteredReminders.length === 0 ? (
                  <div className="text-center py-8">
                    <Bell className={`w-16 h-16 mx-auto mb-4 ${
                      theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                    }`} />
                    <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {reminders.length === 0 ? 'Нет напоминаний. Создайте первое!' : 'Нет напоминаний, соответствующих фильтрам'}
                    </p>
                  </div>
                ) : (
                  filteredReminders.map(reminder => {
                    const category = categories[reminder.category as keyof typeof categories]
                    return (
                      <div key={reminder.id} className={`p-4 rounded-lg border transition-all ${
                        theme === 'dark' ? 'border-gray-600' : 'border-gray-200'
                      } ${isOverdue(reminder) ? 'border-red-500 border-l-4' : ''} ${
                        !reminder.isActive ? 'opacity-50' : ''
                      }`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <button
                                onClick={() => toggleReminder(reminder.id)}
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                  reminder.isActive
                                    ? 'bg-purple-500 border-purple-500 text-white'
                                    : theme === 'dark'
                                      ? 'border-gray-500 hover:border-purple-500'
                                      : 'border-gray-300 hover:border-purple-500'
                                }`}
                              >
                                {reminder.isActive && <Check className="w-4 h-4" />}
                              </button>
                              
                              <span className="text-lg">{category?.icon}</span>
                              
                              <h4 className={`font-semibold ${
                                theme === 'dark' ? 'text-white' : 'text-gray-900'
                              }`}>
                                {reminder.title}
                              </h4>
                              
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                              }`}>
                                {category?.name}
                              </span>
                            </div>
                            
                            {reminder.description && (
                              <p className={`mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                {reminder.description}
                              </p>
                            )}
                            
                            <div className="flex flex-wrap items-center gap-4 text-sm">
                              <div className={`flex items-center gap-1 ${
                                isOverdue(reminder) ? 'text-red-500' : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                <Calendar className="w-4 h-4" />
                                {formatDateTime(reminder.datetime)}
                                {isOverdue(reminder) && ' (просрочено)'}
                              </div>
                              
                              {reminder.repeat !== 'none' && (
                                <div className={`flex items-center gap-1 ${
                                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                }`}>
                                  <Repeat className="w-4 h-4" />
                                  {repeatLabels[reminder.repeat]}
                                </div>
                              )}
                              
                              <div className="flex items-center gap-2">
                                {reminder.soundEnabled ? (
                                  <Volume2 className={`w-4 h-4 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
                                ) : (
                                  <VolumeX className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                                )}
                                
                                {reminder.notificationEnabled && (
                                  <Bell className={`w-4 h-4 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => setEditingReminder(reminder)}
                              className={`p-2 rounded-lg transition-colors ${
                                theme === 'dark' ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                              }`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => deleteReminder(reminder.id)}
                              className={`p-2 rounded-lg transition-colors ${
                                theme === 'dark' ? 'hover:bg-red-900/30 text-red-400' : 'hover:bg-red-50 text-red-600'
                              }`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Модальное окно добавления напоминания */}
        {showAddReminder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className={`w-full max-w-md p-6 rounded-2xl ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Новое напоминание
              </h2>
              
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Название напоминания"
                  value={newReminder.title}
                  onChange={(e) => setNewReminder(prev => ({ ...prev, title: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                />
                
                <textarea
                  placeholder="Описание (необязательно)"
                  value={newReminder.description}
                  onChange={(e) => setNewReminder(prev => ({ ...prev, description: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border resize-none h-24 transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                />
                
                <input
                  type="datetime-local"
                  value={newReminder.datetime}
                  onChange={(e) => setNewReminder(prev => ({ ...prev, datetime: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <select
                    value={newReminder.category}
                    onChange={(e) => setNewReminder(prev => ({ ...prev, category: e.target.value }))}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                  >
                    {Object.entries(categories).map(([key, cat]) => (
                      <option key={key} value={key}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                  
                  <select
                    value={newReminder.repeat}
                    onChange={(e) => setNewReminder(prev => ({ ...prev, repeat: e.target.value as Reminder['repeat'] }))}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                  >
                    {Object.entries(repeatLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-3">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={newReminder.soundEnabled}
                      onChange={(e) => setNewReminder(prev => ({ ...prev, soundEnabled: e.target.checked }))}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                      Звуковое уведомление
                    </span>
                  </label>
                  
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={newReminder.notificationEnabled}
                      onChange={(e) => setNewReminder(prev => ({ ...prev, notificationEnabled: e.target.checked }))}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                      Браузерное уведомление
                    </span>
                  </label>
                </div>
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={addReminder}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Создать
                </button>
                <button
                  onClick={() => setShowAddReminder(false)}
                  className={`flex-1 font-semibold py-3 px-6 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}