import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Play, Pause, RotateCcw, Settings, Coffee, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

type TimerMode = 'work' | 'shortBreak' | 'longBreak'
type TimerStatus = 'idle' | 'running' | 'paused'

interface PomodoroSettings {
  workDuration: number
  shortBreakDuration: number
  longBreakDuration: number
  longBreakInterval: number
  autoStartBreaks: boolean
  autoStartWork: boolean
}

const DEFAULT_SETTINGS: PomodoroSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartWork: false
}

export default function PomodoroTimer() {
  const { theme } = useThemeStore()
  const [settings, setSettings] = useState<PomodoroSettings>(DEFAULT_SETTINGS)
  const [mode, setMode] = useState<TimerMode>('work')
  const [status, setStatus] = useState<TimerStatus>('idle')
  const [timeLeft, setTimeLeft] = useState(settings.workDuration * 60)
  const [completedPomodoros, setCompletedPomodoros] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Инициализация аудио
  useEffect(() => {
    // Создаем простой звуковой сигнал
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    
    const createBeep = () => {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.value = 800
      oscillator.type = 'sine'
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    }

    audioRef.current = { play: createBeep } as any
  }, [])

  // Обновление времени при изменении настроек
  useEffect(() => {
    if (status === 'idle') {
      const duration = mode === 'work' 
        ? settings.workDuration 
        : mode === 'shortBreak' 
          ? settings.shortBreakDuration 
          : settings.longBreakDuration
      setTimeLeft(duration * 60)
    }
  }, [settings, mode, status])

  // Основной таймер
  useEffect(() => {
    if (status === 'running' && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1)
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
  }, [status, timeLeft])

  // Обработка завершения таймера
  useEffect(() => {
    if (timeLeft === 0 && status === 'running') {
      audioRef.current?.play()
      setStatus('idle')
      
      if (mode === 'work') {
        const newCompletedPomodoros = completedPomodoros + 1
        setCompletedPomodoros(newCompletedPomodoros)
        
        // Определяем тип перерыва
        const isLongBreak = newCompletedPomodoros % settings.longBreakInterval === 0
        const nextMode = isLongBreak ? 'longBreak' : 'shortBreak'
        setMode(nextMode)
        
        if (settings.autoStartBreaks) {
          setTimeout(() => setStatus('running'), 1000)
        }
      } else {
        setMode('work')
        if (settings.autoStartWork) {
          setTimeout(() => setStatus('running'), 1000)
        }
      }
    }
  }, [timeLeft, status, mode, completedPomodoros, settings])

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleStart = () => {
    setStatus('running')
  }

  const handlePause = () => {
    setStatus('paused')
  }

  const handleReset = () => {
    setStatus('idle')
    const duration = mode === 'work' 
      ? settings.workDuration 
      : mode === 'shortBreak' 
        ? settings.shortBreakDuration 
        : settings.longBreakDuration
    setTimeLeft(duration * 60)
  }

  const handleModeChange = (newMode: TimerMode) => {
    setMode(newMode)
    setStatus('idle')
  }

  const getProgress = (): number => {
    const totalTime = mode === 'work' 
      ? settings.workDuration * 60
      : mode === 'shortBreak' 
        ? settings.shortBreakDuration * 60
        : settings.longBreakDuration * 60
    return ((totalTime - timeLeft) / totalTime) * 100
  }

  const getModeConfig = (timerMode: TimerMode) => {
    switch (timerMode) {
      case 'work':
        return {
          label: 'Работа',
          icon: Target,
          color: theme === 'dark' ? 'text-red-400' : 'text-red-600',
          bgColor: theme === 'dark' ? 'bg-red-900/20' : 'bg-red-50',
          borderColor: 'border-red-500'
        }
      case 'shortBreak':
        return {
          label: 'Короткий перерыв',
          icon: Coffee,
          color: theme === 'dark' ? 'text-green-400' : 'text-green-600',
          bgColor: theme === 'dark' ? 'bg-green-900/20' : 'bg-green-50',
          borderColor: 'border-green-500'
        }
      case 'longBreak':
        return {
          label: 'Длинный перерыв',
          icon: Coffee,
          color: theme === 'dark' ? 'text-blue-400' : 'text-blue-600',
          bgColor: theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50',
          borderColor: 'border-blue-500'
        }
    }
  }

  const currentModeConfig = getModeConfig(mode)
  const IconComponent = currentModeConfig.icon

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/time" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к времени</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Pomodoro таймер
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Техника управления временем для повышения продуктивности
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="pomodoro-timer"
            toolName="Pomodoro таймер"
            category="time"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основной таймер */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              {/* Переключатель режимов */}
              <div className="flex justify-center mb-8">
                <div className={`inline-flex rounded-lg p-1 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  {(['work', 'shortBreak', 'longBreak'] as TimerMode[]).map((timerMode) => {
                    const config = getModeConfig(timerMode)
                    return (
                      <button
                        key={timerMode}
                        onClick={() => handleModeChange(timerMode)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          mode === timerMode
                            ? `${config.bgColor} ${config.color}`
                            : theme === 'dark'
                              ? 'text-gray-400 hover:text-gray-200'
                              : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {config.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Круговой прогресс */}
              <div className="flex justify-center mb-8">
                <div className="relative w-64 h-64">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      stroke={theme === 'dark' ? '#374151' : '#e5e7eb'}
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 45}`}
                      strokeDashoffset={`${2 * Math.PI * 45 * (1 - getProgress() / 100)}`}
                      className={currentModeConfig.color}
                      style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <IconComponent className={`w-8 h-8 mb-2 ${currentModeConfig.color}`} />
                    <div className={`text-4xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                      {formatTime(timeLeft)}
                    </div>
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {currentModeConfig.label}
                    </div>
                  </div>
                </div>
              </div>

              {/* Кнопки управления */}
              <div className="flex justify-center space-x-4">
                {status === 'running' ? (
                  <button
                    onClick={handlePause}
                    className="flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    <Pause className="w-5 h-5" />
                    <span>Пауза</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStart}
                    className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    <Play className="w-5 h-5" />
                    <span>{status === 'paused' ? 'Продолжить' : 'Старт'}</span>
                  </button>
                )}
                
                <button
                  onClick={handleReset}
                  className={`flex items-center space-x-2 font-semibold py-3 px-6 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>Сброс</span>
                </button>

                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={`flex items-center space-x-2 font-semibold py-3 px-6 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  <span>Настройки</span>
                </button>
              </div>

              {/* Настройки */}
              {showSettings && (
                <div className={`mt-8 p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Настройки таймера
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Работа (минуты)
                      </label>
                      <input
                        type="number"
                        value={settings.workDuration}
                        onChange={(e) => setSettings(prev => ({ ...prev, workDuration: parseInt(e.target.value) || 25 }))}
                        className={`w-full px-3 py-2 border rounded-lg ${
                          theme === 'dark' 
                            ? 'bg-gray-600 border-gray-500 text-gray-100' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        min="1"
                        max="60"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Короткий перерыв (минуты)
                      </label>
                      <input
                        type="number"
                        value={settings.shortBreakDuration}
                        onChange={(e) => setSettings(prev => ({ ...prev, shortBreakDuration: parseInt(e.target.value) || 5 }))}
                        className={`w-full px-3 py-2 border rounded-lg ${
                          theme === 'dark' 
                            ? 'bg-gray-600 border-gray-500 text-gray-100' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        min="1"
                        max="30"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Длинный перерыв (минуты)
                      </label>
                      <input
                        type="number"
                        value={settings.longBreakDuration}
                        onChange={(e) => setSettings(prev => ({ ...prev, longBreakDuration: parseInt(e.target.value) || 15 }))}
                        className={`w-full px-3 py-2 border rounded-lg ${
                          theme === 'dark' 
                            ? 'bg-gray-600 border-gray-500 text-gray-100' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        min="1"
                        max="60"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Длинный перерыв каждые (помидоров)
                      </label>
                      <input
                        type="number"
                        value={settings.longBreakInterval}
                        onChange={(e) => setSettings(prev => ({ ...prev, longBreakInterval: parseInt(e.target.value) || 4 }))}
                        className={`w-full px-3 py-2 border rounded-lg ${
                          theme === 'dark' 
                            ? 'bg-gray-600 border-gray-500 text-gray-100' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        min="2"
                        max="10"
                      />
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.autoStartBreaks}
                        onChange={(e) => setSettings(prev => ({ ...prev, autoStartBreaks: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Автоматически начинать перерывы
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.autoStartWork}
                        onChange={(e) => setSettings(prev => ({ ...prev, autoStartWork: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Автоматически начинать работу
                      </span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Статистика и информация */}
          <div className="space-y-6">
            {/* Статистика */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Статистика сессии
              </h3>
              <div className="space-y-4">
                <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Завершенные помидоры
                  </div>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    {completedPomodoros}
                  </div>
                </div>
                <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    До длинного перерыва
                  </div>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    {settings.longBreakInterval - (completedPomodoros % settings.longBreakInterval)}
                  </div>
                </div>
              </div>
            </div>

            {/* Информация о технике */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Техника Pomodoro
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>
                  1. Выберите задачу для выполнения
                </p>
                <p>
                  2. Поставьте таймер на 25 минут
                </p>
                <p>
                  3. Работайте над задачей до звонка таймера
                </p>
                <p>
                  4. Сделайте короткий перерыв (5 минут)
                </p>
                <p>
                  5. После каждого 4-го помидора делайте длинный перерыв (15-30 минут)
                </p>
              </div>
            </div>

            {/* Советы */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Советы
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>
                  • Не прерывайте помидор - если отвлеклись, начните заново
                </p>
                <p>
                  • Используйте перерывы для отдыха, а не для других задач
                </p>
                <p>
                  • Планируйте задачи заранее
                </p>
                <p>
                  • Отслеживайте количество помидоров на задачу
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}