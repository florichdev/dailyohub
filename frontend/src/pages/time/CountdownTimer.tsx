import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Clock, Play, Pause, Square, Settings, Bell, Calendar, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface CountdownState {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalSeconds: number
  isRunning: boolean
  isFinished: boolean
}

interface EventTemplate {
  id: string
  name: string
  icon: string
  duration: number // в секундах
  description: string
}

interface SavedCountdown {
  id: string
  name: string
  targetDate: string
  description: string
  created: string
}

const eventTemplates: EventTemplate[] = [
  { id: 'pomodoro', name: 'Помодоро', icon: '🍅', duration: 25 * 60, description: '25 минут фокусной работы' },
  { id: 'break', name: 'Короткий перерыв', icon: '☕', duration: 5 * 60, description: '5 минут отдыха' },
  { id: 'longBreak', name: 'Длинный перерыв', icon: '🛋️', duration: 15 * 60, description: '15 минут отдыха' },
  { id: 'meeting', name: 'Встреча', icon: '👥', duration: 30 * 60, description: '30 минут на встречу' },
  { id: 'workout', name: 'Тренировка', icon: '💪', duration: 45 * 60, description: '45 минут спорта' },
  { id: 'cooking', name: 'Готовка', icon: '👨‍🍳', duration: 20 * 60, description: '20 минут на приготовление' },
  { id: 'meditation', name: 'Медитация', icon: '🧘', duration: 10 * 60, description: '10 минут медитации' },
  { id: 'reading', name: 'Чтение', icon: '📚', duration: 60 * 60, description: '1 час чтения' }
]

export default function CountdownTimer() {
  const { theme } = useThemeStore()
  const [countdown, setCountdown] = useState<CountdownState>({
    days: 0,
    hours: 0,
    minutes: 5,
    seconds: 0,
    totalSeconds: 300,
    isRunning: false,
    isFinished: false
  })
  
  const [inputTime, setInputTime] = useState({ days: 0, hours: 0, minutes: 5, seconds: 0 })
  const [targetDate, setTargetDate] = useState('')
  const [eventName, setEventName] = useState('')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [visualEffects, setVisualEffects] = useState(true)
  const [savedCountdowns, setSavedCountdowns] = useState<SavedCountdown[]>([])
  const [showSettings, setShowSettings] = useState(false)
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Загрузка настроек из localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('countdown-settings')
    if (savedSettings) {
      const settings = JSON.parse(savedSettings)
      setSoundEnabled(settings.soundEnabled ?? true)
      setNotificationsEnabled(settings.notificationsEnabled ?? false)
      setVisualEffects(settings.visualEffects ?? true)
    }

    const saved = localStorage.getItem('saved-countdowns')
    if (saved) {
      setSavedCountdowns(JSON.parse(saved))
    }

    // Запрос разрешения на уведомления
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        setNotificationsEnabled(permission === 'granted')
      })
    }

    // Создание аудио элемента
    audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT')
  }, [])

  // Сохранение настроек
  useEffect(() => {
    const settings = { soundEnabled, notificationsEnabled, visualEffects }
    localStorage.setItem('countdown-settings', JSON.stringify(settings))
  }, [soundEnabled, notificationsEnabled, visualEffects])

  // Основной таймер
  useEffect(() => {
    if (countdown.isRunning && countdown.totalSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setCountdown(prev => {
          const newTotal = prev.totalSeconds - 1
          
          if (newTotal <= 0) {
            // Таймер завершен
            handleTimerFinish()
            return {
              ...prev,
              days: 0,
              hours: 0,
              minutes: 0,
              seconds: 0,
              totalSeconds: 0,
              isRunning: false,
              isFinished: true
            }
          }
          
          const days = Math.floor(newTotal / (24 * 60 * 60))
          const hours = Math.floor((newTotal % (24 * 60 * 60)) / (60 * 60))
          const minutes = Math.floor((newTotal % (60 * 60)) / 60)
          const seconds = newTotal % 60
          
          return {
            ...prev,
            days,
            hours,
            minutes,
            seconds,
            totalSeconds: newTotal
          }
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [countdown.isRunning, countdown.totalSeconds])

  const handleTimerFinish = () => {
    // Звуковое уведомление
    if (soundEnabled && audioRef.current) {
      audioRef.current.play().catch(console.error)
    }

    // Браузерное уведомление
    if (notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Обратный отсчёт завершен!', {
        body: eventName || 'Время истекло',
        icon: '/favicon.ico'
      })
    }

    // Визуальные эффекты
    if (visualEffects) {
      document.body.style.animation = 'pulse 0.5s ease-in-out 3'
      setTimeout(() => {
        document.body.style.animation = ''
      }, 1500)
    }
  }

  const startTimer = () => {
    if (countdown.totalSeconds > 0) {
      setCountdown(prev => ({ ...prev, isRunning: true, isFinished: false }))
    }
  }

  const pauseTimer = () => {
    setCountdown(prev => ({ ...prev, isRunning: false }))
  }

  const stopTimer = () => {
    setCountdown(prev => ({
      ...prev,
      isRunning: false,
      isFinished: false,
      days: inputTime.days,
      hours: inputTime.hours,
      minutes: inputTime.minutes,
      seconds: inputTime.seconds,
      totalSeconds: inputTime.days * 24 * 60 * 60 + inputTime.hours * 60 * 60 + inputTime.minutes * 60 + inputTime.seconds
    }))
  }

  const setCustomTime = () => {
    const totalSeconds = inputTime.days * 24 * 60 * 60 + inputTime.hours * 60 * 60 + inputTime.minutes * 60 + inputTime.seconds
    setCountdown({
      days: inputTime.days,
      hours: inputTime.hours,
      minutes: inputTime.minutes,
      seconds: inputTime.seconds,
      totalSeconds,
      isRunning: false,
      isFinished: false
    })
  }

  const setTemplate = (template: EventTemplate) => {
    const days = Math.floor(template.duration / (24 * 60 * 60))
    const hours = Math.floor((template.duration % (24 * 60 * 60)) / (60 * 60))
    const minutes = Math.floor((template.duration % (60 * 60)) / 60)
    const seconds = template.duration % 60
    
    setInputTime({ days, hours, minutes, seconds })
    setEventName(template.name)
    setCountdown({
      days,
      hours,
      minutes,
      seconds,
      totalSeconds: template.duration,
      isRunning: false,
      isFinished: false
    })
  }

  const setTargetDateTime = () => {
    if (targetDate) {
      const target = new Date(targetDate).getTime()
      const now = new Date().getTime()
      const difference = Math.max(0, Math.floor((target - now) / 1000))
      
      const days = Math.floor(difference / (24 * 60 * 60))
      const hours = Math.floor((difference % (24 * 60 * 60)) / (60 * 60))
      const minutes = Math.floor((difference % (60 * 60)) / 60)
      const seconds = difference % 60
      
      setCountdown({
        days,
        hours,
        minutes,
        seconds,
        totalSeconds: difference,
        isRunning: false,
        isFinished: false
      })
      
      setInputTime({ days, hours, minutes, seconds })
    }
  }

  const saveCountdown = () => {
    if (eventName && targetDate) {
      const newCountdown: SavedCountdown = {
        id: Date.now().toString(),
        name: eventName,
        targetDate,
        description: `${countdown.days}д ${countdown.hours}ч ${countdown.minutes}м ${countdown.seconds}с`,
        created: new Date().toISOString()
      }
      
      const updated = [...savedCountdowns, newCountdown]
      setSavedCountdowns(updated)
      localStorage.setItem('saved-countdowns', JSON.stringify(updated))
    }
  }

  const loadSavedCountdown = (saved: SavedCountdown) => {
    setEventName(saved.name)
    setTargetDate(saved.targetDate)
    setTargetDateTime()
  }

  const deleteSavedCountdown = (id: string) => {
    const updated = savedCountdowns.filter(c => c.id !== id)
    setSavedCountdowns(updated)
    localStorage.setItem('saved-countdowns', JSON.stringify(updated))
  }

  const getProgressPercentage = () => {
    const originalTotal = inputTime.days * 24 * 60 * 60 + inputTime.hours * 60 * 60 + inputTime.minutes * 60 + inputTime.seconds
    if (originalTotal === 0) return 0
    return ((originalTotal - countdown.totalSeconds) / originalTotal) * 100
  }

  const formatTime = (value: number) => value.toString().padStart(2, '0')

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/time" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-indigo-400 hover:bg-gray-800'
              : 'text-indigo-600 hover:bg-indigo-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к инструментам времени
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Обратный отсчёт
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Таймер обратного отсчёта с визуальными эффектами и уведомлениями
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="countdown-timer"
              toolName="Обратный отсчёт"
              category="time"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основной таймер */}
          <div className="lg:col-span-2">
            <div className={`p-8 rounded-2xl shadow-lg text-center ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${countdown.isFinished && visualEffects ? 'animate-pulse' : ''}`}>
              
              {/* Прогресс бар */}
              {countdown.totalSeconds > 0 && (
                <div className={`w-full h-2 rounded-full mb-8 ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                }`}>
                  <div 
                    className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000"
                    style={{ width: `${getProgressPercentage()}%` }}
                  ></div>
                </div>
              )}

              {/* Отображение времени */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-3xl md:text-4xl font-bold ${
                    countdown.isFinished ? 'text-red-500' : theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                  }`}>
                    {formatTime(countdown.days)}
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    дней
                  </div>
                </div>
                
                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-3xl md:text-4xl font-bold ${
                    countdown.isFinished ? 'text-red-500' : theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                  }`}>
                    {formatTime(countdown.hours)}
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    часов
                  </div>
                </div>
                
                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-3xl md:text-4xl font-bold ${
                    countdown.isFinished ? 'text-red-500' : theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                  }`}>
                    {formatTime(countdown.minutes)}
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    минут
                  </div>
                </div>
                
                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-3xl md:text-4xl font-bold ${
                    countdown.isFinished ? 'text-red-500' : theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                  }`}>
                    {formatTime(countdown.seconds)}
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    секунд
                  </div>
                </div>
              </div>

              {/* Название события */}
              {eventName && (
                <div className={`mb-6 p-3 rounded-lg ${
                  theme === 'dark' ? 'bg-indigo-900/30 border border-indigo-700' : 'bg-indigo-50 border border-indigo-200'
                }`}>
                  <p className={`text-lg font-semibold ${
                    theme === 'dark' ? 'text-indigo-300' : 'text-indigo-700'
                  }`}>
                    {eventName}
                  </p>
                </div>
              )}

              {/* Статус */}
              {countdown.isFinished && (
                <div className={`mb-6 p-4 rounded-lg ${
                  theme === 'dark' ? 'bg-red-900/30 border border-red-700' : 'bg-red-50 border border-red-200'
                }`}>
                  <p className={`text-xl font-bold text-red-500 flex items-center justify-center gap-2`}>
                    <Bell className="w-6 h-6" />
                    Время истекло!
                  </p>
                </div>
              )}

              {/* Управление */}
              <div className="flex justify-center gap-4">
                <button
                  onClick={countdown.isRunning ? pauseTimer : startTimer}
                  disabled={countdown.totalSeconds === 0}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                    countdown.totalSeconds === 0
                      ? theme === 'dark'
                        ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : countdown.isRunning
                        ? 'bg-orange-600 hover:bg-orange-700 text-white'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {countdown.isRunning ? (
                    <>
                      <Pause className="w-5 h-5" />
                      Пауза
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Старт
                    </>
                  )}
                </button>
                
                <button
                  onClick={stopTimer}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                    theme === 'dark'
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  <Square className="w-5 h-5" />
                  Сброс
                </button>
                
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                    theme === 'dark'
                      ? 'bg-gray-600 hover:bg-gray-700 text-white'
                      : 'bg-gray-600 hover:bg-gray-700 text-white'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  Настройки
                </button>
              </div>
            </div>
          </div>

          {/* Панель управления */}
          <div className="space-y-6">
            {/* Быстрые шаблоны */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Zap className="w-5 h-5" />
                Быстрые шаблоны
              </h2>
              
              <div className="grid grid-cols-2 gap-2">
                {eventTemplates.map(template => (
                  <button
                    key={template.id}
                    onClick={() => setTemplate(template)}
                    className={`p-3 rounded-lg border transition-colors text-left ${
                      theme === 'dark'
                        ? 'border-gray-600 hover:bg-gray-700'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="text-lg mb-1">{template.icon}</div>
                    <div className={`font-medium text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {template.name}
                    </div>
                    <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {Math.floor(template.duration / 60)} мин
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Настройка времени */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Настройка времени
              </h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Дни
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="365"
                      value={inputTime.days}
                      onChange={(e) => setInputTime(prev => ({ ...prev, days: Number(e.target.value) }))}
                      className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                          : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
                      } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Часы
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={inputTime.hours}
                      onChange={(e) => setInputTime(prev => ({ ...prev, hours: Number(e.target.value) }))}
                      className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                          : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
                      } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Минуты
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={inputTime.minutes}
                      onChange={(e) => setInputTime(prev => ({ ...prev, minutes: Number(e.target.value) }))}
                      className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                          : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
                      } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Секунды
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={inputTime.seconds}
                      onChange={(e) => setInputTime(prev => ({ ...prev, seconds: Number(e.target.value) }))}
                      className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                          : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
                      } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
                    />
                  </div>
                </div>
                
                <input
                  type="text"
                  placeholder="Название события (необязательно)"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
                />
                
                <button
                  onClick={setCustomTime}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Установить время
                </button>
              </div>
            </div>

            {/* Настройки */}
            {showSettings && (
              <div className={`p-6 rounded-2xl shadow-lg ${
                theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
              }`}>
                <h2 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Настройки
                </h2>
                
                <div className="space-y-4">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={soundEnabled}
                      onChange={(e) => setSoundEnabled(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                      Звуковые уведомления
                    </span>
                  </label>
                  
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={notificationsEnabled}
                      onChange={(e) => setNotificationsEnabled(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                      Браузерные уведомления
                    </span>
                  </label>
                  
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={visualEffects}
                      onChange={(e) => setVisualEffects(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                      Визуальные эффекты
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}