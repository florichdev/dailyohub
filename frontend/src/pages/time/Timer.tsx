import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Play, Pause, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton'
import { useThemeStore } from '@/stores/useThemeStore'

export default function Timer() {
  const { theme } = useThemeStore()
  const [minutes, setMinutes] = useState(5)
  const [seconds, setSeconds] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false)
            setIsFinished(true)
            playNotification()
            return 0
          }
          return prev - 1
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
  }, [isRunning, timeLeft])

  const playNotification = () => {
    // Создаем звуковое уведомление
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('Время вышло!')
      utterance.lang = 'ru-RU'
      speechSynthesis.speak(utterance)
    }
    
    // Показываем браузерное уведомление
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Таймер завершён!', {
        body: 'Установленное время истекло',
        icon: '/favicon.ico'
      })
    }
  }

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  const startTimer = () => {
    if (timeLeft === 0) {
      setTimeLeft(minutes * 60 + seconds)
    }
    setIsRunning(true)
    setIsFinished(false)
    requestNotificationPermission()
  }

  const pauseTimer = () => {
    setIsRunning(false)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(0)
    setIsFinished(false)
  }

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getProgress = () => {
    const totalTime = minutes * 60 + seconds
    if (totalTime === 0) return 0
    return ((totalTime - timeLeft) / totalTime) * 100
  }

  const presetTimes = [
    { label: '1 мин', minutes: 1, seconds: 0 },
    { label: '5 мин', minutes: 5, seconds: 0 },
    { label: '10 мин', minutes: 10, seconds: 0 },
    { label: '15 мин', minutes: 15, seconds: 0 },
    { label: '25 мин', minutes: 25, seconds: 0 },
    { label: '30 мин', minutes: 30, seconds: 0 },
  ]

  const setPresetTime = (presetMinutes: number, presetSeconds: number) => {
    if (!isRunning) {
      setMinutes(presetMinutes)
      setSeconds(presetSeconds)
      setTimeLeft(0)
      setIsFinished(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/time" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к времени</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Онлайн таймер
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Удобный таймер с настройкой времени и звуковыми уведомлениями
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="timer"
            toolName="Онлайн таймер"
            category="time"
          />
        </div>
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div className="space-y-8">
          {/* Отображение времени */}
          <div className="text-center">
            <div className={`text-8xl font-mono font-bold mb-4 ${
              isFinished ? 'text-red-600' : timeLeft > 0 ? 'text-primary-600' : 'text-gray-400'
            }`}>
              {timeLeft > 0 ? formatTime(timeLeft) : formatTime(minutes * 60 + seconds)}
            </div>
            
            {timeLeft > 0 && (
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div 
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    isFinished ? 'bg-red-500' : 'bg-primary-500'
                  }`}
                  style={{ width: `${getProgress()}%` }}
                />
              </div>
            )}

            {isFinished && (
              <div className="text-red-600 font-semibold text-xl mb-4">
                Время вышло!
              </div>
            )}
          </div>

          {/* Настройка времени */}
          {timeLeft === 0 && !isRunning && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 text-center">Установить время</h3>
              
              <div className="flex justify-center space-x-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Минуты</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={minutes}
                    onChange={(e) => setMinutes(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-center"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Секунды</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={seconds}
                    onChange={(e) => setSeconds(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-center"
                  />
                </div>
              </div>

              {/* Быстрые настройки */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 text-center">Быстрые настройки</h4>
                <div className="grid grid-cols-3 gap-2">
                  {presetTimes.map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => setPresetTime(preset.minutes, preset.seconds)}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Кнопки управления */}
          <div className="flex justify-center space-x-4">
            {!isRunning ? (
              <button
                onClick={startTimer}
                disabled={minutes === 0 && seconds === 0}
                className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                <Play className="w-5 h-5" />
                <span>Старт</span>
              </button>
            ) : (
              <button
                onClick={pauseTimer}
                className="flex items-center space-x-2 bg-yellow-600 text-white px-6 py-3 rounded-lg hover:bg-yellow-700 transition-colors font-medium"
              >
                <Pause className="w-5 h-5" />
                <span>Пауза</span>
              </button>
            )}
            
            <button
              onClick={resetTimer}
              className="flex items-center space-x-2 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors font-medium"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Сброс</span>
            </button>
          </div>
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Возможности таймера</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">🔔 Уведомления</h3>
            <p className="text-gray-600 text-sm">
              Звуковые и визуальные уведомления при завершении времени. 
              Разрешите уведомления в браузере для лучшего опыта.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">⚡ Быстрые настройки</h3>
            <p className="text-gray-600 text-sm">
              Предустановленные интервалы времени для быстрого запуска таймера 
              без необходимости ручной настройки.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">📊 Прогресс</h3>
            <p className="text-gray-600 text-sm">
              Визуальная полоса прогресса показывает, сколько времени осталось 
              до завершения таймера.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">🎯 Применение</h3>
            <p className="text-gray-600 text-sm">
              Идеально для кулинарии, тренировок, учёбы, работы по методу Pomodoro 
              и других задач, требующих контроля времени.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}