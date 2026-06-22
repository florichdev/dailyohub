import { useState, useEffect } from 'react'
import { ArrowLeft, FileText, Copy, Check, BarChart3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface TextStats {
  characters: number
  charactersNoSpaces: number
  words: number
  sentences: number
  paragraphs: number
  lines: number
  readingTime: number
  speakingTime: number
  mostCommonWords: Array<{ word: string; count: number }>
  averageWordsPerSentence: number
  averageSentencesPerParagraph: number
}

export default function WordCounter() {
  const { theme } = useThemeStore()
  const [text, setText] = useState('')
  const [stats, setStats] = useState<TextStats | null>(null)
  const [copiedStat, setCopiedStat] = useState<string | null>(null)

  useEffect(() => {
    if (text.length === 0) {
      setStats(null)
      return
    }

    const calculateStats = (): TextStats => {
      // Базовые подсчеты
      const characters = text.length
      const charactersNoSpaces = text.replace(/\s/g, '').length
      
      // Подсчет слов (разделенных пробелами, исключая пустые строки)
      const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).filter(word => word.length > 0).length
      
      // Подсчет предложений (по точкам, восклицательным и вопросительным знакам)
      const sentences = text.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0).length
      
      // Подсчет абзацев (по двойным переносам строк или одиночным, если есть текст)
      const paragraphs = text.split(/\n\s*\n/).filter(paragraph => paragraph.trim().length > 0).length
      
      // Подсчет строк
      const lines = text.split('\n').length
      
      // Время чтения (средняя скорость 200 слов в минуту)
      const readingTime = Math.ceil(words / 200)
      
      // Время произношения (средняя скорость 150 слов в минуту)
      const speakingTime = Math.ceil(words / 150)
      
      // Наиболее часто встречающиеся слова
      const wordFrequency: { [key: string]: number } = {}
      const cleanWords = text.toLowerCase()
        .replace(/[^\w\sа-яё]/gi, '') // Убираем знаки препинания
        .split(/\s+/)
        .filter(word => word.length > 2) // Исключаем короткие слова
      
      cleanWords.forEach(word => {
        wordFrequency[word] = (wordFrequency[word] || 0) + 1
      })
      
      const mostCommonWords = Object.entries(wordFrequency)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([word, count]) => ({ word, count }))
      
      // Средние показатели
      const averageWordsPerSentence = sentences > 0 ? Math.round((words / sentences) * 10) / 10 : 0
      const averageSentencesPerParagraph = paragraphs > 0 ? Math.round((sentences / paragraphs) * 10) / 10 : 0

      return {
        characters,
        charactersNoSpaces,
        words,
        sentences,
        paragraphs,
        lines,
        readingTime,
        speakingTime,
        mostCommonWords,
        averageWordsPerSentence,
        averageSentencesPerParagraph
      }
    }

    setStats(calculateStats())
  }, [text])

  const copyToClipboard = async (value: string, statName: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedStat(statName)
      setTimeout(() => setCopiedStat(null), 2000)
    } catch (err) {
      console.error('Ошибка копирования:', err)
    }
  }

  const formatTime = (minutes: number): string => {
    if (minutes < 1) return 'меньше минуты'
    if (minutes === 1) return '1 минута'
    if (minutes < 5) return `${minutes} минуты`
    return `${minutes} минут`
  }

  const getTextComplexity = (): { level: string; description: string; color: string } => {
    if (!stats) return { level: '', description: '', color: '' }
    
    const avgWordsPerSentence = stats.averageWordsPerSentence
    
    if (avgWordsPerSentence < 10) {
      return {
        level: 'Простой',
        description: 'Легко читается, подходит для широкой аудитории',
        color: theme === 'dark' ? 'text-green-400' : 'text-green-600'
      }
    } else if (avgWordsPerSentence < 15) {
      return {
        level: 'Средний',
        description: 'Умеренная сложность, хорошо воспринимается',
        color: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
      }
    } else if (avgWordsPerSentence < 20) {
      return {
        level: 'Сложный',
        description: 'Требует внимательного чтения',
        color: theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
      }
    } else {
      return {
        level: 'Очень сложный',
        description: 'Академический или специализированный текст',
        color: theme === 'dark' ? 'text-red-400' : 'text-red-600'
      }
    }
  }

  const StatCard = ({ title, value, subtitle, copyValue }: { 
    title: string; 
    value: string | number; 
    subtitle?: string; 
    copyValue?: string 
  }) => (
    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            {title}
          </div>
          <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            {value}
          </div>
          {subtitle && (
            <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
              {subtitle}
            </div>
          )}
        </div>
        {copyValue && (
          <button
            onClick={() => copyToClipboard(copyValue, title)}
            className={`p-2 rounded transition-colors ${
              copiedStat === title
                ? 'text-green-600 dark:text-green-400'
                : theme === 'dark'
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
            }`}
            title="Копировать"
          >
            {copiedStat === title ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  )

  const complexity = getTextComplexity()

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/text" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к текстам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
            <FileText className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
          </div>
          <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Подсчёт слов
          </h1>
          <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Анализ текста: слова, символы, предложения и многое другое
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="word-counter"
            toolName="Счетчик слов"
            category="text"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Поле ввода текста */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h2 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Введите или вставьте текст
              </h2>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className={`w-full h-96 p-4 border rounded-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="Начните печатать или вставьте текст для анализа..."
              />
              
              {/* Быстрые действия */}
              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={() => setText('')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Очистить
                </button>
                <button
                  onClick={() => copyToClipboard(text, 'text')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Копировать текст
                </button>
                <button
                  onClick={() => setText(text.toLowerCase())}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  В нижний регистр
                </button>
                <button
                  onClick={() => setText(text.toUpperCase())}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  В ВЕРХНИЙ РЕГИСТР
                </button>
              </div>
            </div>
          </div>

          {/* Статистика */}
          <div className="space-y-6">
            {stats ? (
              <>
                {/* Основная статистика */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Основная статистика
                  </h3>
                  <div className="space-y-4">
                    <StatCard 
                      title="Символов" 
                      value={stats.characters.toLocaleString()} 
                      copyValue={stats.characters.toString()}
                    />
                    <StatCard 
                      title="Символов без пробелов" 
                      value={stats.charactersNoSpaces.toLocaleString()} 
                      copyValue={stats.charactersNoSpaces.toString()}
                    />
                    <StatCard 
                      title="Слов" 
                      value={stats.words.toLocaleString()} 
                      copyValue={stats.words.toString()}
                    />
                    <StatCard 
                      title="Предложений" 
                      value={stats.sentences.toLocaleString()} 
                      copyValue={stats.sentences.toString()}
                    />
                    <StatCard 
                      title="Абзацев" 
                      value={stats.paragraphs.toLocaleString()} 
                      copyValue={stats.paragraphs.toString()}
                    />
                    <StatCard 
                      title="Строк" 
                      value={stats.lines.toLocaleString()} 
                      copyValue={stats.lines.toString()}
                    />
                  </div>
                </div>

                {/* Время чтения */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Время
                  </h3>
                  <div className="space-y-4">
                    <StatCard 
                      title="Время чтения" 
                      value={formatTime(stats.readingTime)}
                      subtitle="~200 слов/мин"
                    />
                    <StatCard 
                      title="Время произношения" 
                      value={formatTime(stats.speakingTime)}
                      subtitle="~150 слов/мин"
                    />
                  </div>
                </div>

                {/* Анализ сложности */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    <BarChart3 className="w-5 h-5" />
                    <span>Анализ текста</span>
                  </h3>
                  <div className="space-y-4">
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Сложность текста
                      </div>
                      <div className={`text-lg font-bold ${complexity.color}`}>
                        {complexity.level}
                      </div>
                      <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                        {complexity.description}
                      </div>
                    </div>
                    <StatCard 
                      title="Слов в предложении" 
                      value={stats.averageWordsPerSentence}
                      subtitle="в среднем"
                    />
                    <StatCard 
                      title="Предложений в абзаце" 
                      value={stats.averageSentencesPerParagraph}
                      subtitle="в среднем"
                    />
                  </div>
                </div>

                {/* Частые слова */}
                {stats.mostCommonWords.length > 0 && (
                  <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                    <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                      Частые слова
                    </h3>
                    <div className="space-y-2">
                      {stats.mostCommonWords.slice(0, 5).map((item, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                            {item.word}
                          </span>
                          <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Введите текст для анализа</p>
                </div>
              </div>
            )}

            {/* Справочная информация */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Справка
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>• Время чтения рассчитано для скорости 200 слов в минуту</p>
                <p>• Время произношения - для скорости 150 слов в минуту</p>
                <p>• Сложность определяется по длине предложений</p>
                <p>• Учитываются только слова длиннее 2 символов</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}