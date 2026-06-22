import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Volume2, VolumeX, Play, Pause, RotateCcw, Ear, Info, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface TestResult {
  frequency: number
  heard: boolean
  volume: number
}

interface FrequencyRange {
  name: string
  min: number
  max: number
  description: string
  color: string
}

const frequencyRanges: FrequencyRange[] = [
  { name: 'Низкие частоты', min: 20, max: 250, description: 'Басы, гром, низкие голоса', color: 'red' },
  { name: 'Низкие средние', min: 250, max: 500, description: 'Мужские голоса, низкие инструменты', color: 'orange' },
  { name: 'Средние частоты', min: 500, max: 2000, description: 'Речь, большинство музыкальных инструментов', color: 'yellow' },
  { name: 'Высокие средние', min: 2000, max: 4000, description: 'Женские голоса, согласные звуки', color: 'green' },
  { name: 'Высокие частоты', min: 4000, max: 8000, description: 'Свистки, детские голоса', color: 'blue' },
  { name: 'Очень высокие', min: 8000, max: 20000, description: 'Шипение, очень высокие звуки', color: 'purple' }
]

const testFrequencies = [125, 250, 500, 1000, 2000, 4000, 8000, 16000]

export default function HearingTest() {
  const { theme } = useThemeStore()
  const [currentFrequency, setCurrentFrequency] = useState(1000)
  const [volume, setVolume] = useState(0.1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [testMode, setTestMode] = useState<'manual' | 'auto'>('manual')
  const [autoTestRunning, setAutoTestRunning] = useState(false)
  const [currentTestIndex, setCurrentTestIndex] = useState(0)
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [showWarning, setShowWarning] = useState(true)
  
  const audioContextRef = useRef<AudioContext | null>(null)
  const oscillatorRef = useRef<OscillatorNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)

  // Инициализация аудио контекста
  useEffect(() => {
    const initAudio = () => {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      } catch (error) {
        console.error('Ошибка инициализации аудио:', error)
      }
    }

    initAudio()

    return () => {
      stopTone()
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  const startTone = () => {
    if (!audioContextRef.current) return

    try {
      // Возобновляем контекст если он приостановлен
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume()
      }

      // Создаем осциллятор и gain node
      oscillatorRef.current = audioContextRef.current.createOscillator()
      gainNodeRef.current = audioContextRef.current.createGain()

      // Настраиваем осциллятор
      oscillatorRef.current.type = 'sine'
      oscillatorRef.current.frequency.setValueAtTime(currentFrequency, audioContextRef.current.currentTime)

      // Настраиваем громкость
      gainNodeRef.current.gain.setValueAtTime(volume, audioContextRef.current.currentTime)

      // Соединяем узлы
      oscillatorRef.current.connect(gainNodeRef.current)
      gainNodeRef.current.connect(audioContextRef.current.destination)

      // Запускаем
      oscillatorRef.current.start()
      setIsPlaying(true)
    } catch (error) {
      console.error('Ошибка воспроизведения тона:', error)
    }
  }

  const stopTone = () => {
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop()
        oscillatorRef.current.disconnect()
      } catch (error) {
        // Игнорируем ошибки при остановке
      }
      oscillatorRef.current = null
    }
    
    if (gainNodeRef.current) {
      gainNodeRef.current.disconnect()
      gainNodeRef.current = null
    }
    
    setIsPlaying(false)
  }

  const toggleTone = () => {
    if (isPlaying) {
      stopTone()
    } else {
      startTone()
    }
  }

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume)
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.setValueAtTime(newVolume, audioContextRef.current!.currentTime)
    }
  }

  const handleFrequencyChange = (newFrequency: number) => {
    setCurrentFrequency(newFrequency)
    if (oscillatorRef.current) {
      oscillatorRef.current.frequency.setValueAtTime(newFrequency, audioContextRef.current!.currentTime)
    }
  }

  const startAutoTest = () => {
    setAutoTestRunning(true)
    setCurrentTestIndex(0)
    setTestResults([])
    setTestMode('auto')
  }

  const recordTestResult = (heard: boolean) => {
    if (!autoTestRunning) return

    const result: TestResult = {
      frequency: testFrequencies[currentTestIndex],
      heard,
      volume
    }

    setTestResults(prev => [...prev, result])

    if (currentTestIndex < testFrequencies.length - 1) {
      setCurrentTestIndex(prev => prev + 1)
      setCurrentFrequency(testFrequencies[currentTestIndex + 1])
      stopTone()
    } else {
      // Тест завершен
      setAutoTestRunning(false)
      stopTone()
    }
  }

  const resetTest = () => {
    setAutoTestRunning(false)
    setCurrentTestIndex(0)
    setTestResults([])
    setCurrentFrequency(1000)
    setVolume(0.1)
    stopTone()
  }

  const getFrequencyRange = (freq: number) => {
    return frequencyRanges.find(range => freq >= range.min && freq <= range.max) || frequencyRanges[2]
  }

  const getHearingAssessment = () => {
    if (testResults.length === 0) return null

    const heardCount = testResults.filter(r => r.heard).length
    const percentage = (heardCount / testResults.length) * 100

    if (percentage >= 90) return { level: 'Отличный', color: 'text-green-500', description: 'Очень хороший слух' }
    if (percentage >= 75) return { level: 'Хороший', color: 'text-blue-500', description: 'Хороший слух' }
    if (percentage >= 60) return { level: 'Средний', color: 'text-yellow-500', description: 'Средний уровень слуха' }
    if (percentage >= 40) return { level: 'Ниже среднего', color: 'text-orange-500', description: 'Возможны проблемы со слухом' }
    return { level: 'Плохой', color: 'text-red-500', description: 'Рекомендуется консультация врача' }
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-purple-50 via-white to-blue-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/tests" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-purple-400 hover:bg-gray-800'
              : 'text-purple-600 hover:bg-purple-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к тестам
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <Ear className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
            </div>
            <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Тест слуха
            </h1>
            <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Проверьте свой слух на разных частотах
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="hearing-test"
              toolName="Тест слуха"
              category="tests"
            />
          </div>
        </div>

        {/* Предупреждение */}
        {showWarning && (
          <div className={`p-6 rounded-2xl shadow-lg mb-8 ${
            theme === 'dark' ? 'bg-yellow-900/20 border border-yellow-700' : 'bg-yellow-50 border border-yellow-200'
          }`}>
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className={`font-bold text-lg mb-2 ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'}`}>
                  Важные предупреждения
                </h3>
                <ul className={`space-y-2 text-sm ${theme === 'dark' ? 'text-yellow-200' : 'text-yellow-700'}`}>
                  <li>• Используйте наушники для более точных результатов</li>
                  <li>• Начните с низкой громкости и увеличивайте постепенно</li>
                  <li>• Проводите тест в тихом помещении</li>
                  <li>• Этот тест не заменяет профессиональную диагностику</li>
                  <li>• При проблемах со слухом обратитесь к врачу</li>
                </ul>
                <button
                  onClick={() => setShowWarning(false)}
                  className={`mt-4 px-4 py-2 rounded-lg font-semibold transition-colors ${
                    theme === 'dark'
                      ? 'bg-yellow-700 hover:bg-yellow-600 text-yellow-100'
                      : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                  }`}
                >
                  Понятно
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основные элементы управления */}
          <div className="lg:col-span-2 space-y-6">
            {/* Генератор тона */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Volume2 className="w-6 h-6" />
                Генератор тона
              </h2>

              {/* Частота */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Частота: {currentFrequency} Гц
                  </label>
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {getFrequencyRange(currentFrequency).name}
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="20000"
                  step="10"
                  value={currentFrequency}
                  onChange={(e) => handleFrequencyChange(Number(e.target.value))}
                  className="w-full"
                  disabled={autoTestRunning}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>20 Гц</span>
                  <span>20 кГц</span>
                </div>
              </div>

              {/* Громкость */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Громкость: {Math.round(volume * 100)}%
                  </label>
                </div>
                <input
                  type="range"
                  min="0"
                  max="0.5"
                  step="0.01"
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                </div>
              </div>

              {/* Управление воспроизведением */}
              <div className="flex justify-center gap-4">
                <button
                  onClick={toggleTone}
                  disabled={autoTestRunning}
                  className={`px-8 py-4 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                    isPlaying
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  } ${autoTestRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-5 h-5" />
                      Остановить
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Воспроизвести
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Быстрый выбор частот */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Стандартные частоты
              </h3>
              
              <div className="grid grid-cols-4 gap-2">
                {testFrequencies.map(freq => (
                  <button
                    key={freq}
                    onClick={() => handleFrequencyChange(freq)}
                    disabled={autoTestRunning}
                    className={`px-3 py-2 rounded-lg font-semibold transition-colors ${
                      currentFrequency === freq
                        ? 'bg-purple-600 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    } ${autoTestRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {freq >= 1000 ? `${freq/1000}k` : freq}
                  </button>
                ))}
              </div>
            </div>

            {/* Автоматический тест */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Автоматический тест
              </h3>
              
              {!autoTestRunning ? (
                <div className="text-center">
                  <p className={`mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Пройдите тест на всех стандартных частотах
                  </p>
                  <button
                    onClick={startAutoTest}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    Начать тест
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <p className={`mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Частота: {testFrequencies[currentTestIndex]} Гц ({currentTestIndex + 1}/{testFrequencies.length})
                  </p>
                  
                  <div className="flex justify-center gap-4 mb-4">
                    <button
                      onClick={toggleTone}
                      className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                        isPlaying
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      {isPlaying ? 'Остановить' : 'Воспроизвести'}
                    </button>
                  </div>
                  
                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => recordTestResult(true)}
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Слышу
                    </button>
                    <button
                      onClick={() => recordTestResult(false)}
                      className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Не слышу
                    </button>
                  </div>
                </div>
              )}
              
              <div className="flex justify-center mt-4">
                <button
                  onClick={resetTest}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  Сбросить
                </button>
              </div>
            </div>
          </div>

          {/* Боковая панель */}
          <div className="space-y-6">
            {/* Информация о частотах */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Info className="w-5 h-5" />
                Частотные диапазоны
              </h3>
              
              <div className="space-y-3">
                {frequencyRanges.map((range, index) => (
                  <div key={index} className={`p-3 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                  }`}>
                    <div className={`font-semibold text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {range.name}
                    </div>
                    <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {range.min}-{range.max} Гц
                    </div>
                    <div className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {range.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Результаты теста */}
            {testResults.length > 0 && (
              <div className={`p-6 rounded-2xl shadow-lg ${
                theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
              }`}>
                <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Результаты теста
                </h3>
                
                {/* Общая оценка */}
                {(() => {
                  const assessment = getHearingAssessment()
                  return assessment ? (
                    <div className={`p-4 rounded-lg mb-4 ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <div className={`text-lg font-bold ${assessment.color}`}>
                        {assessment.level}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {assessment.description}
                      </div>
                      <div className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Услышано: {testResults.filter(r => r.heard).length}/{testResults.length} частот
                      </div>
                    </div>
                  ) : null
                })()}
                
                {/* Детальные результаты */}
                <div className="space-y-2">
                  {testResults.map((result, index) => (
                    <div key={index} className={`flex justify-between items-center p-2 rounded ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {result.frequency} Гц
                      </span>
                      <span className={`text-sm font-semibold ${
                        result.heard ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {result.heard ? '✓' : '✗'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Советы */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Советы для теста
              </h3>
              
              <div className="space-y-3 text-sm">
                <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    🎧 Наушники
                  </div>
                  <div className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    Используйте качественные наушники для точности
                  </div>
                </div>
                
                <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    🔇 Тишина
                  </div>
                  <div className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    Проводите тест в тихом помещении
                  </div>
                </div>
                
                <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    🔊 Громкость
                  </div>
                  <div className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    Начните с низкой громкости
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}