import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Keyboard, RotateCcw, Play, Pause, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface TestResult {
  wpm: number
  accuracy: number
  duration: number
  totalChars: number
  correctChars: number
  incorrectChars: number
  totalWords: number
}

type TestStatus = 'idle' | 'running' | 'paused' | 'finished'
type TestDuration = 30 | 60 | 120 | 300

const TEST_TEXTS = [
  "Быстрая коричневая лиса прыгает через ленивую собаку. Это предложение содержит все буквы алфавита и часто используется для тестирования клавиатур и шрифтов.",
  "Программирование - это искусство решения проблем с помощью кода. Каждый разработчик должен уметь быстро печатать, чтобы эффективно воплощать свои идеи в жизнь.",
  "Скорость печати является важным навыком в современном мире. Чем быстрее вы печатаете, тем больше времени остается на размышления и творчество.",
  "Технологии развиваются с невероятной скоростью. Искусственный интеллект, машинное обучение и автоматизация меняют наш мир каждый день.",
  "Клавиатура - это основной инструмент для взаимодействия с компьютером. Освоение слепого метода печати значительно повышает продуктивность работы."
]

export default function TypingSpeedTest() {
  const { theme } = useThemeStore()
  const [testText, setTestText] = useState('')
  const [userInput, setUserInput] = useState('')
  const [status, setStatus] = useState<TestStatus>('idle')
  const [duration, setDuration] = useState<TestDuration>(60)
  const [timeLeft, setTimeLeft] = useState(duration)
  const [result, setResult] = useState<TestResult | null>(null)
  const [currentCharIndex, setCurrentCharIndex] = useState(0)
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [startTime, setStartTime] = useState<number>(0)
  
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Выбираем случайный текст при загрузке
    const randomText = TEST_TEXTS[Math.floor(Math.random() * TEST_TEXTS.length)]
    setTestText(randomText)
  }, [])

  useEffect(() => {
    setTimeLeft(duration)
  }, [duration])

  useEffect(() => {
    if (status === 'running' && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            finishTest()
            return 0 as 60 | 30 | 120 | 300
          }
          return (prev - 1) as 60 | 30 | 120 | 300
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
  }, [status, timeLeft])

  const startTest = () => {
    setStatus('running')
    setStartTime(Date.now())
    setUserInput('')
    setCurrentCharIndex(0)
    setErrors(new Set())
    setResult(null)
    inputRef.current?.focus()
  }

  const pauseTest = () => {
    setStatus('paused')
  }

  const resumeTest = () => {
    setStatus('running')
    inputRef.current?.focus()
  }

  const resetTest = () => {
    setStatus('idle')
    setTimeLeft(duration)
    setUserInput('')
    setCurrentCharIndex(0)
    setErrors(new Set())
    setResult(null)
    
    // Выбираем новый случайный текст
    const randomText = TEST_TEXTS[Math.floor(Math.random() * TEST_TEXTS.length)]
    setTestText(randomText)
  }

  const finishTest = () => {
    setStatus('finished')
    
    const actualDuration = (Date.now() - startTime) / 1000 / 60 // в минутах
    const totalChars = userInput.length
    const correctChars = totalChars - errors.size
    const incorrectChars = errors.size
    
    // Подсчет слов (считаем пробелы + 1)
    const totalWords = userInput.trim().split(/\s+/).length
    
    // WPM = (правильные символы / 5) / время в минутах
    const wpm = Math.round((correctChars / 5) / actualDuration)
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0

    const testResult: TestResult = {
      wpm,
      accuracy,
      duration: Math.round(actualDuration * 60),
      totalChars,
      correctChars,
      incorrectChars,
      totalWords
    }

    setResult(testResult)
  }

  const handleInputChange = (value: string) => {
    if (status !== 'running') return

    setUserInput(value)
    
    // Проверяем каждый символ
    const newErrors = new Set<number>()
    for (let i = 0; i < value.length; i++) {
      if (i < testText.length && value[i] !== testText[i]) {
        newErrors.add(i)
      }
    }
    setErrors(newErrors)
    setCurrentCharIndex(value.length)

    // Если текст закончился, завершаем тест
    if (value.length >= testText.length) {
      finishTest()
    }
  }

  const getCharClass = (index: number): string => {
    if (index < userInput.length) {
      if (errors.has(index)) {
        return theme === 'dark' ? 'bg-red-900 text-red-200' : 'bg-red-200 text-red-800'
      } else {
        return theme === 'dark' ? 'bg-green-900 text-green-200' : 'bg-green-200 text-green-800'
      }
    } else if (index === currentCharIndex && status === 'running') {
      return theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
    }
    return theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getWPMColor = (wpm: number): string => {
    if (wpm >= 60) return 'text-green-600 dark:text-green-400'
    if (wpm >= 40) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getAccuracyColor = (accuracy: number): string => {
    if (accuracy >= 95) return 'text-green-600 dark:text-green-400'
    if (accuracy >= 85) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const currentWPM = status === 'running' && userInput.length > 0 
    ? Math.round(((userInput.length - errors.size) / 5) / ((duration - timeLeft) / 60))
    : 0

  const currentAccuracy = userInput.length > 0 
    ? Math.round(((userInput.length - errors.size) / userInput.length) * 100)
    : 100

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/tests" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к тестам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-indigo-900' : 'bg-indigo-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
            <Keyboard className={`w-8 h-8 ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
          </div>
          <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Тест скорости печати
          </h1>
          <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Проверьте свою скорость и точность печати
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="typing-speed-test"
            toolName="Тест скорости печати"
            category="tests"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Настройки теста */}
        {status === 'idle' && (
          <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6 mb-8`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
              Настройки теста
            </h3>
            <div className="flex flex-wrap gap-3">
              {[30, 60, 120, 300].map((time) => (
                <button
                  key={time}
                  onClick={() => setDuration(time as TestDuration)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    duration === time
                      ? 'bg-primary-600 text-white'
                      : theme === 'dark'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {time < 60 ? `${time}с` : `${time / 60}мин`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Статистика в реальном времени */}
        {(status === 'running' || status === 'paused') && (
          <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6 mb-8`}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                  {formatTime(timeLeft)}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Осталось времени
                </div>
              </div>
              <div className="text-center">
                <div className={`text-3xl font-bold ${getWPMColor(currentWPM)}`}>
                  {currentWPM}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Слов в минуту
                </div>
              </div>
              <div className="text-center">
                <div className={`text-3xl font-bold ${getAccuracyColor(currentAccuracy)}`}>
                  {currentAccuracy}%
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Точность
                </div>
              </div>
              <div className="text-center">
                <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                  {userInput.length}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Символов
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Текст для печати */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8 mb-8`}>
          <div className={`text-xl leading-relaxed font-mono mb-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
            {testText.split('').map((char, index) => (
              <span key={index} className={getCharClass(index)}>
                {char}
              </span>
            ))}
          </div>

          {/* Поле ввода */}
          <textarea
            ref={inputRef}
            value={userInput}
            onChange={(e) => handleInputChange(e.target.value)}
            disabled={status === 'idle' || status === 'finished'}
            className={`w-full h-32 p-4 border rounded-lg font-mono text-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
              theme === 'dark' 
                ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                : 'bg-white border-gray-300 text-gray-900'
            }`}
            placeholder={status === 'idle' ? 'Нажмите "Начать тест" чтобы начать печатать...' : 'Печатайте текст выше...'}
          />

          {/* Кнопки управления */}
          <div className="flex justify-center space-x-4 mt-6">
            {status === 'idle' && (
              <button
                onClick={startTest}
                className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                <Play className="w-5 h-5" />
                <span>Начать тест</span>
              </button>
            )}

            {status === 'running' && (
              <button
                onClick={pauseTest}
                className="flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                <Pause className="w-5 h-5" />
                <span>Пауза</span>
              </button>
            )}

            {status === 'paused' && (
              <button
                onClick={resumeTest}
                className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                <Play className="w-5 h-5" />
                <span>Продолжить</span>
              </button>
            )}

            {(status === 'running' || status === 'paused' || status === 'finished') && (
              <button
                onClick={resetTest}
                className={`flex items-center space-x-2 font-semibold py-3 px-6 rounded-lg transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                <RotateCcw className="w-5 h-5" />
                <span>Новый тест</span>
              </button>
            )}
          </div>
        </div>

        {/* Результаты теста */}
        {result && (
          <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
            <h3 className={`text-2xl font-bold mb-6 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
              <Trophy className="w-6 h-6 text-yellow-500" />
              <span>Результаты теста</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className={`p-6 rounded-lg text-center ${theme === 'dark' ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                <div className={`text-4xl font-bold mb-2 ${getWPMColor(result.wpm)}`}>
                  {result.wpm}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  Слов в минуту
                </div>
              </div>

              <div className={`p-6 rounded-lg text-center ${theme === 'dark' ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
                <div className={`text-4xl font-bold mb-2 ${getAccuracyColor(result.accuracy)}`}>
                  {result.accuracy}%
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                  Точность
                </div>
              </div>

              <div className={`p-6 rounded-lg text-center ${theme === 'dark' ? 'bg-purple-900/20 border border-purple-800' : 'bg-purple-50 border border-purple-200'}`}>
                <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-purple-300' : 'text-purple-700'}`}>
                  {result.correctChars}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                  Правильных символов
                </div>
              </div>

              <div className={`p-6 rounded-lg text-center ${theme === 'dark' ? 'bg-orange-900/20 border border-orange-800' : 'bg-orange-50 border border-orange-200'}`}>
                <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'}`}>
                  {result.incorrectChars}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`}>
                  Ошибок
                </div>
              </div>
            </div>

            {/* Оценка результата */}
            <div className={`mt-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Оценка результата:
              </h4>
              <div className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {result.wpm >= 60 && result.accuracy >= 95 && 'Отличный результат! Вы печатаете очень быстро и точно.'}
                {result.wpm >= 40 && result.wpm < 60 && result.accuracy >= 90 && 'Хороший результат! Продолжайте тренироваться.'}
                {result.wpm >= 20 && result.wpm < 40 && 'Средний результат. Рекомендуем больше практиковаться.'}
                {result.wpm < 20 && 'Начальный уровень. Регулярная практика поможет улучшить скорость.'}
                {result.accuracy < 85 && ' Обратите внимание на точность печати.'}
              </div>
            </div>
          </div>
        )}

        {/* Советы */}
        <div className={`mt-8 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
          <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Советы для улучшения скорости печати
          </h3>
          <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <p>• Используйте все 10 пальцев при печати</p>
            <p>• Не смотрите на клавиатуру во время печати</p>
            <p>• Держите правильную осанку и положение рук</p>
            <p>• Практикуйтесь регулярно, хотя бы 15-20 минут в день</p>
            <p>• Сначала работайте над точностью, затем над скоростью</p>
            <p>• Изучите расположение клавиш и используйте мышечную память</p>
          </div>
        </div>
      </div>
    </div>
  )
}