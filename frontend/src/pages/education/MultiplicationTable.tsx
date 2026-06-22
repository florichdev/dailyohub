import React, { useState, useEffect } from 'react'
import { ArrowLeft, Calculator, Play, Pause, RotateCcw, Trophy, Target, Clock, Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface Question {
  num1: number
  num2: number
  answer: number
  userAnswer?: number
  isCorrect?: boolean
  timeSpent?: number
}

interface GameStats {
  correct: number
  incorrect: number
  totalTime: number
  averageTime: number
  streak: number
  bestStreak: number
}

interface Settings {
  tables: number[]
  questionCount: number
  timeLimit: number
  showHints: boolean
  playSound: boolean
}

export default function MultiplicationTable() {
  const { theme } = useThemeStore()
  const [mode, setMode] = useState<'table' | 'practice' | 'test'>('table')
  const [selectedTable, setSelectedTable] = useState(2)
  const [settings, setSettings] = useState<Settings>({
    tables: [2, 3, 4, 5],
    questionCount: 10,
    timeLimit: 30,
    showHints: true,
    playSound: true
  })
  
  // Режим практики/теста
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [userInput, setUserInput] = useState('')
  const [gameActive, setGameActive] = useState(false)
  const [gameStats, setGameStats] = useState<GameStats>({
    correct: 0,
    incorrect: 0,
    totalTime: 0,
    averageTime: 0,
    streak: 0,
    bestStreak: 0
  })
  const [questionStartTime, setQuestionStartTime] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [showResult, setShowResult] = useState(false)

  // Статистика
  const [allTimeStats, setAllTimeStats] = useState({
    totalQuestions: 0,
    correctAnswers: 0,
    bestTime: 0,
    gamesPlayed: 0
  })

  // Загрузка статистики из localStorage
  useEffect(() => {
    const savedStats = localStorage.getItem('multiplication-stats')
    if (savedStats) {
      setAllTimeStats(JSON.parse(savedStats))
    }

    const savedSettings = localStorage.getItem('multiplication-settings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [])

  // Сохранение настроек
  useEffect(() => {
    localStorage.setItem('multiplication-settings', JSON.stringify(settings))
  }, [settings])

  // Таймер для теста
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (gameActive && mode === 'test' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimeUp()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [gameActive, mode, timeLeft])

  const generateQuestions = () => {
    const newQuestions: Question[] = []
    for (let i = 0; i < settings.questionCount; i++) {
      const table = settings.tables[Math.floor(Math.random() * settings.tables.length)]
      const multiplier = Math.floor(Math.random() * 10) + 1
      newQuestions.push({
        num1: table,
        num2: multiplier,
        answer: table * multiplier
      })
    }
    return newQuestions
  }

  const startGame = () => {
    const newQuestions = generateQuestions()
    setQuestions(newQuestions)
    setCurrentQuestion(0)
    setUserInput('')
    setGameActive(true)
    setShowResult(false)
    setGameStats({
      correct: 0,
      incorrect: 0,
      totalTime: 0,
      averageTime: 0,
      streak: 0,
      bestStreak: 0
    })
    setQuestionStartTime(Date.now())
    if (mode === 'test') {
      setTimeLeft(settings.timeLimit)
    }
  }

  const submitAnswer = () => {
    if (!userInput.trim()) return

    const currentQ = questions[currentQuestion]
    const userAnswer = parseInt(userInput)
    const isCorrect = userAnswer === currentQ.answer
    const timeSpent = Date.now() - questionStartTime

    // Обновляем вопрос
    const updatedQuestions = [...questions]
    updatedQuestions[currentQuestion] = {
      ...currentQ,
      userAnswer,
      isCorrect,
      timeSpent
    }
    setQuestions(updatedQuestions)

    // Обновляем статистику
    const newStats = { ...gameStats }
    if (isCorrect) {
      newStats.correct++
      newStats.streak++
      newStats.bestStreak = Math.max(newStats.bestStreak, newStats.streak)
    } else {
      newStats.incorrect++
      newStats.streak = 0
    }
    newStats.totalTime += timeSpent
    newStats.averageTime = newStats.totalTime / (newStats.correct + newStats.incorrect)
    setGameStats(newStats)

    // Показываем результат на секунду
    setShowResult(true)
    setTimeout(() => {
      setShowResult(false)
      nextQuestion()
    }, 1000)
  }

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
      setUserInput('')
      setQuestionStartTime(Date.now())
    } else {
      endGame()
    }
  }

  const handleTimeUp = () => {
    // Отмечаем текущий вопрос как неправильный
    if (currentQuestion < questions.length) {
      const updatedQuestions = [...questions]
      updatedQuestions[currentQuestion] = {
        ...updatedQuestions[currentQuestion],
        userAnswer: 0,
        isCorrect: false,
        timeSpent: settings.timeLimit * 1000
      }
      setQuestions(updatedQuestions)
      
      const newStats = { ...gameStats }
      newStats.incorrect++
      newStats.streak = 0
      setGameStats(newStats)
    }
    endGame()
  }

  const endGame = () => {
    setGameActive(false)
    
    // Обновляем общую статистику
    const newAllTimeStats = {
      totalQuestions: allTimeStats.totalQuestions + questions.length,
      correctAnswers: allTimeStats.correctAnswers + gameStats.correct,
      bestTime: allTimeStats.bestTime === 0 ? gameStats.averageTime : Math.min(allTimeStats.bestTime, gameStats.averageTime),
      gamesPlayed: allTimeStats.gamesPlayed + 1
    }
    setAllTimeStats(newAllTimeStats)
    localStorage.setItem('multiplication-stats', JSON.stringify(newAllTimeStats))
  }

  const resetGame = () => {
    setGameActive(false)
    setQuestions([])
    setCurrentQuestion(0)
    setUserInput('')
    setShowResult(false)
    setTimeLeft(0)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && gameActive && userInput.trim()) {
      submitAnswer()
    }
  }

  const getTableData = (table: number) => {
    return Array.from({ length: 10 }, (_, i) => ({
      multiplier: i + 1,
      result: table * (i + 1)
    }))
  }

  const getAccuracy = () => {
    if (allTimeStats.totalQuestions === 0) return 0
    return Math.round((allTimeStats.correctAnswers / allTimeStats.totalQuestions) * 100)
  }

  const formatTime = (ms: number) => {
    return (ms / 1000).toFixed(1) + 's'
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-green-50 via-white to-blue-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/education" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-green-400 hover:bg-gray-800'
              : 'text-green-600 hover:bg-green-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к образованию
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Таблица умножения
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Изучение и тренировка таблицы умножения с интерактивными играми
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="multiplication-table"
              toolName="Таблица умножения"
              category="education"
            />
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
              {allTimeStats.gamesPlayed}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Игр сыграно
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {getAccuracy()}%
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Точность
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
              {allTimeStats.totalQuestions}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Всего вопросов
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`}>
              {allTimeStats.bestTime > 0 ? formatTime(allTimeStats.bestTime) : '-'}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Лучшее время
            </div>
          </div>
        </div>

        {/* Переключатель режимов */}
        <div className={`p-6 rounded-2xl shadow-lg mb-8 ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setMode('table')}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                mode === 'table'
                  ? 'bg-green-600 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📚 Изучение
            </button>
            <button
              onClick={() => setMode('practice')}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                mode === 'practice'
                  ? 'bg-green-600 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🎯 Практика
            </button>
            <button
              onClick={() => setMode('test')}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                mode === 'test'
                  ? 'bg-green-600 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              ⏱️ Тест на время
            </button>
          </div>
        </div>

        {/* Режим изучения */}
        {mode === 'table' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Выберите таблицу
              </h2>
              
              <div className="grid grid-cols-3 gap-3">
                {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                  <button
                    key={num}
                    onClick={() => setSelectedTable(num)}
                    className={`p-4 rounded-lg font-bold text-lg transition-colors ${
                      selectedTable === num
                        ? 'bg-green-600 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Таблица умножения на {selectedTable}
              </h2>
              
              <div className="space-y-3">
                {getTableData(selectedTable).map(({ multiplier, result }) => (
                  <div key={multiplier} className={`p-4 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {selectedTable} × {multiplier}
                      </span>
                      <span className={`text-xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                        = {result}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Режим практики/теста */}
        {(mode === 'practice' || mode === 'test') && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Настройки */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Настройки
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Таблицы для изучения
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                      <button
                        key={num}
                        onClick={() => {
                          const newTables = settings.tables.includes(num)
                            ? settings.tables.filter(t => t !== num)
                            : [...settings.tables, num]
                          setSettings(prev => ({ ...prev, tables: newTables }))
                        }}
                        className={`p-2 rounded font-semibold transition-colors ${
                          settings.tables.includes(num)
                            ? 'bg-green-600 text-white'
                            : theme === 'dark'
                              ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Количество вопросов: {settings.questionCount}
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    value={settings.questionCount}
                    onChange={(e) => setSettings(prev => ({ ...prev, questionCount: Number(e.target.value) }))}
                    className="w-full"
                  />
                </div>
                
                {mode === 'test' && (
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Время на тест: {settings.timeLimit}с
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="120"
                      value={settings.timeLimit}
                      onChange={(e) => setSettings(prev => ({ ...prev, timeLimit: Number(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
              
              <button
                onClick={startGame}
                disabled={gameActive || settings.tables.length === 0}
                className={`w-full mt-6 py-3 px-6 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                  gameActive || settings.tables.length === 0
                    ? theme === 'dark'
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                <Play className="w-5 h-5" />
                Начать {mode === 'practice' ? 'практику' : 'тест'}
              </button>
              
              {gameActive && (
                <button
                  onClick={resetGame}
                  className={`w-full mt-2 py-3 px-6 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                    theme === 'dark'
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  <RotateCcw className="w-5 h-5" />
                  Сбросить
                </button>
              )}
            </div>

            {/* Игровая область */}
            <div className="lg:col-span-2">
              {gameActive && questions.length > 0 ? (
                <div className={`p-8 rounded-2xl shadow-lg text-center ${
                  theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
                }`}>
                  {/* Прогресс и таймер */}
                  <div className="flex justify-between items-center mb-8">
                    <div className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Вопрос {currentQuestion + 1} из {questions.length}
                    </div>
                    {mode === 'test' && (
                      <div className={`text-lg font-bold ${
                        timeLeft <= 10 ? 'text-red-500' : theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        <Clock className="w-5 h-5 inline mr-1" />
                        {timeLeft}s
                      </div>
                    )}
                    <div className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Серия: {gameStats.streak}
                    </div>
                  </div>

                  {/* Прогресс бар */}
                  <div className={`w-full h-2 rounded-full mb-8 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                  }`}>
                    <div 
                      className="h-2 rounded-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-300"
                      style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    ></div>
                  </div>

                  {/* Вопрос */}
                  <div className="mb-8">
                    <div className={`text-6xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {questions[currentQuestion]?.num1} × {questions[currentQuestion]?.num2}
                    </div>
                    <div className={`text-4xl ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      = ?
                    </div>
                  </div>

                  {/* Результат */}
                  {showResult && questions[currentQuestion]?.userAnswer !== undefined && (
                    <div className={`mb-6 p-4 rounded-lg ${
                      questions[currentQuestion]?.isCorrect
                        ? 'bg-green-100 text-green-800 border border-green-200'
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      <div className="flex items-center justify-center gap-2 text-xl font-bold">
                        {questions[currentQuestion]?.isCorrect ? (
                          <>
                            <Check className="w-6 h-6" />
                            Правильно!
                          </>
                        ) : (
                          <>
                            <X className="w-6 h-6" />
                            Неправильно. Ответ: {questions[currentQuestion]?.answer}
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Ввод ответа */}
                  <div className="mb-6">
                    <input
                      type="number"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Введите ответ"
                      className={`w-32 px-4 py-3 text-2xl text-center rounded-lg border transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500'
                          : 'bg-white border-gray-300 text-gray-900 focus:border-green-500'
                      } focus:outline-none focus:ring-2 focus:ring-green-500/20`}
                      disabled={showResult}
                      autoFocus
                    />
                  </div>

                  <button
                    onClick={submitAnswer}
                    disabled={!userInput.trim() || showResult}
                    className={`px-8 py-3 rounded-lg font-semibold transition-colors ${
                      !userInput.trim() || showResult
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    Ответить
                  </button>

                  {/* Статистика игры */}
                  <div className="grid grid-cols-3 gap-4 mt-8">
                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-lg font-bold text-green-500`}>
                        {gameStats.correct}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Правильно
                      </div>
                    </div>
                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-lg font-bold text-red-500`}>
                        {gameStats.incorrect}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Неправильно
                      </div>
                    </div>
                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-lg font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {gameStats.bestStreak}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Лучшая серия
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`p-12 rounded-2xl shadow-lg text-center ${
                  theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
                }`}>
                  {questions.length > 0 && !gameActive ? (
                    // Результаты игры
                    <div>
                      <Trophy className={`w-16 h-16 mx-auto mb-4 ${
                        gameStats.correct > gameStats.incorrect ? 'text-yellow-500' : theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                      }`} />
                      <h2 className={`text-3xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        Игра завершена!
                      </h2>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                          <div className={`text-2xl font-bold text-green-500`}>
                            {gameStats.correct}
                          </div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            Правильно
                          </div>
                        </div>
                        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                          <div className={`text-2xl font-bold text-red-500`}>
                            {gameStats.incorrect}
                          </div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            Неправильно
                          </div>
                        </div>
                        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                          <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                            {Math.round((gameStats.correct / questions.length) * 100)}%
                          </div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            Точность
                          </div>
                        </div>
                        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                          <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                            {gameStats.bestStreak}
                          </div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            Лучшая серия
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={startGame}
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
                      >
                        Играть снова
                      </button>
                    </div>
                  ) : (
                    // Начальное состояние
                    <div>
                      <Target className={`w-16 h-16 mx-auto mb-4 ${
                        theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                      }`} />
                      <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {mode === 'practice' ? 'Режим практики' : 'Тест на время'}
                      </h2>
                      <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {mode === 'practice' 
                          ? 'Тренируйтесь в своем темпе без ограничений по времени'
                          : 'Решите максимум примеров за ограниченное время'
                        }
                      </p>
                      <p className={`mt-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        Настройте параметры слева и нажмите "Начать"
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}