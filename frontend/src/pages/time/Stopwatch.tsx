import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Play, Pause, RotateCcw, Flag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface LapTime {
  id: number
  time: number
  lapTime: number
  position: number
}

type StopwatchStatus = 'idle' | 'running' | 'paused'

export default function Stopwatch() {
  const { theme } = useThemeStore()
  const [time, setTime] = useState(0) // время в миллисекундах
  const [status, setStatus] = useState<StopwatchStatus>('idle')
  const [laps, setLaps] = useState<LapTime[]>([])
  const [lastLapTime, setLastLapTime] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)
  const pausedTimeRef = useRef<number>(0)

  useEffect(() => {
    if (status === 'running') {
      intervalRef.current = setInterval(() => {
        const now = Date.now()
        setTime(pausedTimeRef.current + (now - startTimeRef.current))
      }, 10) // Обновляем каждые 10мс для точности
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
  }, [status])

  const handleStart = () => {
    startTimeRef.current = Date.now()
    setStatus('running')
  }

  const handlePause = () => {
    pausedTimeRef.current = time
    setStatus('paused')
  }

  const handleReset = () => {
    setStatus('idle')
    setTime(0)
    setLaps([])
    setLastLapTime(0)
    pausedTimeRef.current = 0
  }

  const handleLap = () => {
    if (status !== 'running') return

    const currentTime = time
    const lapTime = currentTime - lastLapTime
    const newLap: LapTime = {
      id: laps.length + 1,
      time: currentTime,
      lapTime: lapTime,
      position: laps.length + 1
    }

    setLaps(prev => [newLap, ...prev]) // Добавляем в начало для отображения последнего круга сверху
    setLastLapTime(currentTime)
  }

  const formatTime = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const ms = Math.floor((milliseconds % 1000) / 10)

    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
  }

  const formatTimeDetailed = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    const ms = Math.floor((milliseconds % 1000) / 10)

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
  }

  const getBestLap = (): LapTime | null => {
    if (laps.length === 0) return null
    return laps.reduce((best, current) => 
      current.lapTime < best.lapTime ? current : best
    )
  }

  const getWorstLap = (): LapTime | null => {
    if (laps.length === 0) return null
    return laps.reduce((worst, current) => 
      current.lapTime > worst.lapTime ? current : worst
    )
  }

  const getAverageLapTime = (): number => {
    if (laps.length === 0) return 0
    const totalLapTime = laps.reduce((sum, lap) => sum + lap.lapTime, 0)
    return totalLapTime / laps.length
  }

  const bestLap = getBestLap()
  const worstLap = getWorstLap()
  const averageLapTime = getAverageLapTime()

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
            Секундомер
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Точное измерение времени с функцией кругов
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="stopwatch"
            toolName="Секундомер"
            category="time"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основной секундомер */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              {/* Дисплей времени */}
              <div className="text-center mb-8">
                <div className={`text-6xl md:text-7xl font-mono font-bold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                  {formatTimeDetailed(time)}
                </div>
                <div className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {status === 'idle' && 'Готов к запуску'}
                  {status === 'running' && 'Секундомер работает'}
                  {status === 'paused' && 'Секундомер на паузе'}
                </div>
              </div>

              {/* Кнопки управления */}
              <div className="flex justify-center space-x-4 mb-8">
                {status === 'idle' && (
                  <button
                    onClick={handleStart}
                    className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors"
                  >
                    <Play className="w-6 h-6" />
                    <span>Старт</span>
                  </button>
                )}

                {status === 'running' && (
                  <>
                    <button
                      onClick={handlePause}
                      className="flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors"
                    >
                      <Pause className="w-6 h-6" />
                      <span>Пауза</span>
                    </button>
                    <button
                      onClick={handleLap}
                      className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors"
                    >
                      <Flag className="w-6 h-6" />
                      <span>Круг</span>
                    </button>
                  </>
                )}

                {status === 'paused' && (
                  <>
                    <button
                      onClick={handleStart}
                      className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors"
                    >
                      <Play className="w-6 h-6" />
                      <span>Продолжить</span>
                    </button>
                    <button
                      onClick={handleLap}
                      className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors"
                    >
                      <Flag className="w-6 h-6" />
                      <span>Круг</span>
                    </button>
                  </>
                )}

                {(status === 'paused' || status === 'running') && (
                  <button
                    onClick={handleReset}
                    className={`flex items-center space-x-2 font-semibold py-4 px-8 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                    }`}
                  >
                    <RotateCcw className="w-6 h-6" />
                    <span>Сброс</span>
                  </button>
                )}
              </div>

              {/* Статистика кругов */}
              {laps.length > 0 && (
                <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Статистика кругов
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                        Лучший круг
                      </div>
                      <div className={`font-mono font-bold ${theme === 'dark' ? 'text-green-300' : 'text-green-700'}`}>
                        {bestLap ? formatTime(bestLap.lapTime) : '--:--'}
                      </div>
                      {bestLap && (
                        <div className={`text-xs ${theme === 'dark' ? 'text-green-500' : 'text-green-500'}`}>
                          Круг #{bestLap.position}
                        </div>
                      )}
                    </div>
                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                        Худший круг
                      </div>
                      <div className={`font-mono font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                        {worstLap ? formatTime(worstLap.lapTime) : '--:--'}
                      </div>
                      {worstLap && (
                        <div className={`text-xs ${theme === 'dark' ? 'text-red-500' : 'text-red-500'}`}>
                          Круг #{worstLap.position}
                        </div>
                      )}
                    </div>
                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        Средний круг
                      </div>
                      <div className={`font-mono font-bold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                        {averageLapTime > 0 ? formatTime(averageLapTime) : '--:--'}
                      </div>
                      <div className={`text-xs ${theme === 'dark' ? 'text-blue-500' : 'text-blue-500'}`}>
                        {laps.length} кругов
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Список кругов */}
          <div className="space-y-6">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                История кругов
              </h3>
              
              {laps.length === 0 ? (
                <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <Flag className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>Нажмите "Круг" чтобы зафиксировать время</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {laps.map((lap) => (
                    <div
                      key={lap.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        lap === bestLap
                          ? theme === 'dark'
                            ? 'bg-green-900/20 border border-green-800'
                            : 'bg-green-50 border border-green-200'
                          : lap === worstLap
                            ? theme === 'dark'
                              ? 'bg-red-900/20 border border-red-800'
                              : 'bg-red-50 border border-red-200'
                            : theme === 'dark'
                              ? 'bg-gray-700'
                              : 'bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          lap === bestLap
                            ? theme === 'dark'
                              ? 'bg-green-800 text-green-200'
                              : 'bg-green-200 text-green-800'
                            : lap === worstLap
                              ? theme === 'dark'
                                ? 'bg-red-800 text-red-200'
                                : 'bg-red-200 text-red-800'
                              : theme === 'dark'
                                ? 'bg-gray-600 text-gray-200'
                                : 'bg-gray-200 text-gray-700'
                        }`}>
                          {lap.position}
                        </div>
                        <div>
                          <div className={`font-mono font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                            {formatTime(lap.lapTime)}
                          </div>
                          <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            Общее: {formatTime(lap.time)}
                          </div>
                        </div>
                      </div>
                      {lap === bestLap && (
                        <div className={`text-xs font-medium ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                          Лучший
                        </div>
                      )}
                      {lap === worstLap && (
                        <div className={`text-xs font-medium ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                          Худший
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Информация */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Использование
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>• Нажмите "Старт" для запуска секундомера</p>
                <p>• "Круг" - зафиксировать промежуточное время</p>
                <p>• "Пауза" - приостановить отсчет</p>
                <p>• "Сброс" - обнулить время и круги</p>
                <p>• Точность измерения: до сотых долей секунды</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}