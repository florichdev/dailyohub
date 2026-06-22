import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Zap, Play, RotateCcw, Trophy, Target, Clock, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface TestResult {
  attempt: number
  reactionTime: number
  timestamp: string
}

interface TestStats {
  totalTests: number
  averageTime: number
  bestTime: number
  worstTime: number
  last10Average: number
}

export default function ReactionTest() {
  const { theme } = useThemeStore()
  const [gameState, setGameState] = useState<'waiting' | 'ready' | 'go' | 'clicked' | 'tooEarly'>('waiting')
  const [startTime, setStartTime] = useState(0)
  const [reactionTime, setReactionTime] = useState(0)
  const [results, setResults] = useState<TestResult[]>([])
  const [currentAttempt, setCurrentAttempt] = useState(0)
  const [countdown, setCountdown] = useState(0)
  const [stats, setStats] = useState<TestStats>({
    totalTests: 0,
    averageTime: 0,
    bestTime: 0,
    worstTime: 0,
    last10Average: 0
  })
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const countdownRef = useRef<NodeJS.Timeout | null>(null)

  // Загрузка результатов из localStorage
  useEffect(() => {
    const savedResults = localStorage.getItem('reaction-test-results')
    if (savedResults) {
      const parsedResults = JSON.parse(savedResults)
      setResults(parsedResults)
      calculateStats(parsedResults)
    }
  }, [])

  // Сохранение результатов в localStorage
  useEffect(() => {
    if (results.length > 0) {
      localStorage.setItem('reaction-test-results', JSON.stringify(results))
      calculateStats(results)
    }
  }, [results])

  const calculateStats = (testResults: TestResult[]) => {
    if (testResults.length === 0) {
      setStats({
        totalTests: 0,
        averageTime: 0,
        bestTime: 0,
        worstTime: 0,
        last10Average: 0
      })
      return
    }

    const times = testResults.map(r => r.reactionTime)
    const totalTests = testResults.length
    const averageTime = times.reduce((sum, time) => sum + time, 0) / totalTests
    const bestTime = Math.min(...times)
    const worstTime = Math.max(...times)
    
    const last10 = times.slice(-10)
    const last10Average = last10.reduce((sum, time) => sum + time, 0) / last10.length

    setStats({
      totalTests,
      averageTime,
      bestTime,
      worstTime,
      last10Average
    })
  }

  const startTest = () => {
    setGameState('ready')
    setCountdown(3)
    
    // Обратный отсчет
    let count = 3
    countdownRef.current = setInterval(() => {
      count--
      setCountdown(count)
      
      if (count === 0) {
        if (countdownRef.current) {
          clearInterval(countdownRef.current)
        }
        
        // Случайная задержка от 1 до 5 секунд
        const delay = Math.random() * 4000 + 1000
        
        timeoutRef.current = setTimeout(() => {
          setGameState('go')
          setStartTime(Date.now())
        }, delay)
      }
    }, 1000)
  }

  const handleClick = () => {
    if (gameState === 'waiting') {
      startTest()
    } else if (gameState === 'ready') {
      // Слишком рано нажали
      setGameState('tooEarly')
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      if (countdownRef.current) {
        clearInterval(countdownRef.current)
      }
    } else if (gameState === 'go') {
      // Правильное нажатие
      const endTime = Date.now()
      const reaction = endTime - startTime
      setReactionTime(reaction)
      setGameState('clicked')
      
      // Сохраняем результат
      const newResult: TestResult = {
        attempt: currentAttempt + 1,
        reactionTime: reaction,
        timestamp: new Date().toISOString()
      }
      
      setResults(prev => [...prev, newResult])
      setCurrentAttempt(prev => prev + 1)
    }
  }

  const resetTest = () => {
    setGameState('waiting')
    setReactionTime(0)
    setCountdown(0)
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current)
    }
  }

  const clearHistory = () => {
    setResults([])
    setCurrentAttempt(0)
    localStorage.removeItem('reaction-test-results')
    setStats({
      totalTests: 0,
      averageTime: 0,
      bestTime: 0,
      worstTime: 0,
      last10Average: 0
    })
  }

  const getReactionRating = (time: number) => {
    if (time < 200) return { rating: 'Отлично!', color: 'text-green-500', description: 'Профессиональный уровень' }
    if (time < 250) return { rating: 'Очень хорошо', color: 'text-blue-500', description: 'Выше среднего' }
    if (time < 300) return { rating: 'Хорошо', color: 'text-yellow-500', description: 'Средний уровень' }
    if (time < 400) return { rating: 'Нормально', color: 'text-orange-500', description: 'Ниже среднего' }
    return { rating: 'Медленно', color: 'text-red-500', description: 'Требует тренировки' }
  }

  const getBackgroundColor = () => {
    if (gameState === 'go') return 'bg-green-500'
    if (gameState === 'tooEarly') return 'bg-red-500'
    if (gameState === 'ready') return 'bg-yellow-500'
    return theme === 'dark' ? 'bg-gray-800' : 'bg-white'
  }

  const getInstruction = () => {
    switch (gameState) {
      case 'waiting':
        return 'Нажмите, чтобы начать тест'
      case 'ready':
        return countdown > 0 ? `Приготовьтесь... ${countdown}` : 'Ждите зеленый цвет...'
      case 'go':
        return 'НАЖМИТЕ СЕЙЧАС!'
      case 'clicked':
        return `Ваша реакция: ${reactionTime} мс`
      case 'tooEarly':
        return 'Слишком рано! Попробуйте снова'
      default:
        return ''
    }
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-yellow-50 via-white to-orange-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/tests" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-yellow-400 hover:bg-gray-800'
              : 'text-yellow-600 hover:bg-yellow-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к тестам
        </Link>

        <div className="mb-8">
          <div className="flex-1"></div>
          <div className="text-center flex-1">
            <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-yellow-900' : 'bg-yellow-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <Zap className={`w-8 h-8 ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`} />
            </div>
            <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Тест реакции
            </h1>
            <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Проверьте скорость своей реакции на визуальный стимул
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="reaction-test"
              toolName="Тест реакции"
              category="tests"
            />
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`}>
              {stats.totalTests}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Всего тестов
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {stats.averageTime > 0 ? Math.round(stats.averageTime) : '-'}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Среднее (мс)
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
              {stats.bestTime > 0 ? stats.bestTime : '-'}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Лучший (мс)
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
              {stats.worstTime > 0 ? stats.worstTime : '-'}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Худший (мс)
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
              {stats.last10Average > 0 ? Math.round(stats.last10Average) : '-'}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Последние 10
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основная область теста */}
          <div className="lg:col-span-2">
            <div 
              onClick={handleClick}
              className={`relative h-96 rounded-2xl shadow-lg cursor-pointer transition-all duration-200 flex items-center justify-center ${
                getBackgroundColor()
              } ${gameState === 'go' ? 'transform scale-105' : ''}`}
            >
              <div className="text-center">
                <div className={`text-3xl md:text-4xl font-bold mb-4 ${
                  gameState === 'go' || gameState === 'tooEarly' ? 'text-white' : 
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {getInstruction()}
                </div>
                
                {gameState === 'clicked' && (
                  <div className="space-y-4">
                    <div className={`text-6xl font-bold ${getReactionRating(reactionTime).color}`}>
                      {reactionTime} мс
                    </div>
                    <div className={`text-xl ${getReactionRating(reactionTime).color}`}>
                      {getReactionRating(reactionTime).rating}
                    </div>
                    <div className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {getReactionRating(reactionTime).description}
                    </div>
                  </div>
                )}
                
                {gameState === 'waiting' && (
                  <div className={`flex items-center justify-center gap-2 text-xl ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    <Play className="w-6 h-6" />
                    Начать тест
                  </div>
                )}
              </div>
            </div>
            
            {/* Управление */}
            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={resetTest}
                className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                  theme === 'dark'
                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                <RotateCcw className="w-5 h-5" />
                Сбросить
              </button>
              
              {results.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Очистить историю
                </button>
              )}
            </div>
          </div>

          {/* Боковая панель */}
          <div className="space-y-6">
            {/* Инструкции */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-4 flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Target className="w-6 h-6" />
                Как проходить тест
              </h2>
              
              <div className="space-y-3 text-sm">
                <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    1. Подготовка
                  </div>
                  <div className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    Нажмите на область теста для начала
                  </div>
                </div>
                
                <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    2. Ожидание
                  </div>
                  <div className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    Дождитесь зеленого цвета (не нажимайте раньше!)
                  </div>
                </div>
                
                <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className={`font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    3. Реакция
                  </div>
                  <div className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    Как только увидите зеленый - сразу нажимайте!
                  </div>
                </div>
              </div>
            </div>

            {/* Нормы реакции */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-4 flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Trophy className="w-6 h-6" />
                Нормы реакции
              </h2>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-green-500 font-semibold">Отлично</span>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    &lt; 200 мс
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-500 font-semibold">Очень хорошо</span>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    200-250 мс
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-yellow-500 font-semibold">Хорошо</span>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    250-300 мс
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-orange-500 font-semibold">Нормально</span>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    300-400 мс
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-red-500 font-semibold">Медленно</span>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    &gt; 400 мс
                  </span>
                </div>
              </div>
            </div>

            {/* История результатов */}
            {results.length > 0 && (
              <div className={`p-6 rounded-2xl shadow-lg ${
                theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
              }`}>
                <h2 className={`text-2xl font-bold mb-4 flex items-center gap-2 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  <TrendingUp className="w-6 h-6" />
                  Последние результаты
                </h2>
                
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {results.slice(-10).reverse().map((result, index) => (
                    <div key={result.attempt} className={`flex justify-between items-center p-2 rounded ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Попытка {result.attempt}
                      </span>
                      <span className={`font-semibold ${getReactionRating(result.reactionTime).color}`}>
                        {result.reactionTime} мс
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Советы */}
        <div className={`mt-8 p-6 rounded-2xl shadow-lg ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Советы для улучшения реакции
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🎯 Концентрация
              </div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Сосредоточьтесь на центре экрана и не отвлекайтесь
              </div>
            </div>
            
            <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                💪 Тренировки
              </div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Регулярные тренировки улучшают скорость реакции
              </div>
            </div>
            
            <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                😴 Отдых
              </div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Хороший сон и отдых улучшают реакцию
              </div>
            </div>
            
            <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🎮 Игры
              </div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Видеоигры и спорт развивают быстроту реакции
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}