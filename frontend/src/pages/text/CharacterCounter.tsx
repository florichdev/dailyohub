import { useState, useEffect } from 'react'
import { ArrowLeft, FileText, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton';
import { useThemeStore } from '@/stores/useThemeStore';

interface TextStats {
  characters: number
  charactersNoSpaces: number
  words: number
  sentences: number
  paragraphs: number
  lines: number
  readingTime: number
}

export default function CharacterCounter() {
  const { theme } = useThemeStore()
  const [text, setText] = useState('')
  const [stats, setStats] = useState<TextStats>({
    characters: 0,
    charactersNoSpaces: 0,
    words: 0,
    sentences: 0,
    paragraphs: 0,
    lines: 0,
    readingTime: 0
  })

  useEffect(() => {
    calculateStats(text)
  }, [text])

  const calculateStats = (inputText: string) => {
    const characters = inputText.length
    const charactersNoSpaces = inputText.replace(/\s/g, '').length
    
    // Подсчет слов
    const words = inputText.trim() === '' ? 0 : inputText.trim().split(/\s+/).length
    
    // Подсчет предложений
    const sentences = inputText.trim() === '' ? 0 : inputText.split(/[.!?]+/).filter(s => s.trim().length > 0).length
    
    // Подсчет абзацев
    const paragraphs = inputText.trim() === '' ? 0 : inputText.split(/\n\s*\n/).filter(p => p.trim().length > 0).length
    
    // Подсчет строк
    const lines = inputText === '' ? 0 : inputText.split('\n').length
    
    // Время чтения (средняя скорость 200 слов в минуту)
    const readingTime = Math.ceil(words / 200)

    setStats({
      characters,
      charactersNoSpaces,
      words,
      sentences,
      paragraphs,
      lines,
      readingTime
    })
  }

  const clearText = () => {
    setText('')
  }

  const formatNumber = (num: number) => {
    return num.toLocaleString('ru-RU')
  }

  const getTextComplexity = () => {
    if (stats.words === 0) return null
    
    const avgWordsPerSentence = stats.words / Math.max(stats.sentences, 1)
    const avgCharsPerWord = stats.charactersNoSpaces / Math.max(stats.words, 1)
    
    let complexity = 'Простой'
    let color = theme === 'dark' ? 'text-green-300' : 'text-green-600'
    let bg = theme === 'dark' ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200'
    
    if (avgWordsPerSentence > 20 || avgCharsPerWord > 6) {
      complexity = 'Сложный'
      color = theme === 'dark' ? 'text-red-300' : 'text-red-600'
      bg = theme === 'dark' ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200'
    } else if (avgWordsPerSentence > 15 || avgCharsPerWord > 5) {
      complexity = 'Средний'
      color = theme === 'dark' ? 'text-yellow-300' : 'text-yellow-600'
      bg = theme === 'dark' ? 'bg-yellow-900/30 border-yellow-700' : 'bg-yellow-50 border-yellow-200'
    }
    
    return { complexity, color, bg, avgWordsPerSentence, avgCharsPerWord }
  }

  const complexity = getTextComplexity()

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/text" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к текстам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Подсчёт символов</h1>
          <p className="text-base text-gray-600 dark:text-gray-300">
            Анализ текста: символы, слова, предложения и время чтения
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="character-counter"
            toolName="Счетчик символов"
            category="text"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Текстовое поле */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Введите текст</h2>
              <button
                onClick={clearText}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Очистить
              </button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Введите или вставьте текст для анализа..."
              className="w-full h-96 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>
        </div>

        {/* Статистика */}
        <div className="space-y-6">
          {/* Основная статистика */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Статистика
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Символов:</span>
                <span className="font-semibold">{formatNumber(stats.characters)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Без пробелов:</span>
                <span className="font-semibold">{formatNumber(stats.charactersNoSpaces)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Слов:</span>
                <span className="font-semibold">{formatNumber(stats.words)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Предложений:</span>
                <span className="font-semibold">{formatNumber(stats.sentences)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Абзацев:</span>
                <span className="font-semibold">{formatNumber(stats.paragraphs)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Строк:</span>
                <span className="font-semibold">{formatNumber(stats.lines)}</span>
              </div>
            </div>
          </div>

          {/* Время чтения */}
          <div className={`rounded-lg border p-4 ${theme === 'dark' ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200'}`}>
            <h4 className={`font-semibold mb-2 flex items-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
              <Clock className="w-4 h-4 mr-2" />
              Время чтения
            </h4>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {stats.readingTime} {stats.readingTime === 1 ? 'минута' : stats.readingTime < 5 ? 'минуты' : 'минут'}
            </div>
            <div className={`text-sm mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              При скорости 200 слов/мин
            </div>
          </div>

          {/* Сложность текста */}
          {complexity && (
            <div className={`rounded-lg border p-4 ${complexity.bg}`}>
              <h4 className={`font-semibold mb-2 ${complexity.color}`}>
                Сложность текста
              </h4>
              <div className={`text-lg font-bold ${complexity.color} mb-2`}>
                {complexity.complexity}
              </div>
              <div className={`text-sm space-y-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                <div>Слов в предложении: {complexity.avgWordsPerSentence.toFixed(1)}</div>
                <div>Символов в слове: {complexity.avgCharsPerWord.toFixed(1)}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}