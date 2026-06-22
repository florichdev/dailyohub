import React, { useState, useEffect } from 'react'
import { ArrowLeft, Trash2, Copy, Check, Download, RotateCcw, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface CleaningOperation {
  id: string
  name: string
  description: string
  category: string
  enabled: boolean
}

interface TextStats {
  characters: number
  charactersNoSpaces: number
  words: number
  lines: number
  paragraphs: number
}

const cleaningOperations: CleaningOperation[] = [
  // Пробелы и отступы
  { id: 'trim', name: 'Убрать пробелы в начале и конце', description: 'Удаляет пробелы и табуляции в начале и конце текста', category: 'spaces', enabled: false },
  { id: 'extraSpaces', name: 'Убрать лишние пробелы', description: 'Заменяет множественные пробелы на одинарные', category: 'spaces', enabled: false },
  { id: 'extraLines', name: 'Убрать лишние переносы строк', description: 'Заменяет множественные переносы на одинарные', category: 'spaces', enabled: false },
  { id: 'tabs', name: 'Заменить табуляции на пробелы', description: 'Конвертирует табуляции в пробелы', category: 'spaces', enabled: false },
  { id: 'lineSpaces', name: 'Убрать пробелы в начале строк', description: 'Удаляет отступы в начале каждой строки', category: 'spaces', enabled: false },
  
  // Символы и знаки препинания
  { id: 'punctuation', name: 'Убрать знаки препинания', description: 'Удаляет все знаки препинания', category: 'symbols', enabled: false },
  { id: 'numbers', name: 'Убрать цифры', description: 'Удаляет все цифры из текста', category: 'symbols', enabled: false },
  { id: 'specialChars', name: 'Убрать спецсимволы', description: 'Удаляет специальные символы (!@#$%^&* и т.д.)', category: 'symbols', enabled: false },
  { id: 'brackets', name: 'Убрать скобки и их содержимое', description: 'Удаляет текст в скобках вместе со скобками', category: 'symbols', enabled: false },
  { id: 'quotes', name: 'Убрать кавычки', description: 'Удаляет все виды кавычек', category: 'symbols', enabled: false },
  
  // Форматирование
  { id: 'lowercase', name: 'Привести к нижнему регистру', description: 'Конвертирует весь текст в нижний регистр', category: 'format', enabled: false },
  { id: 'uppercase', name: 'Привести к верхнему регистру', description: 'Конвертирует весь текст в верхний регистр', category: 'format', enabled: false },
  { id: 'capitalize', name: 'Заглавные буквы в словах', description: 'Делает первую букву каждого слова заглавной', category: 'format', enabled: false },
  { id: 'sentence', name: 'Заглавные буквы в предложениях', description: 'Делает первую букву каждого предложения заглавной', category: 'format', enabled: false },
  
  // HTML и разметка
  { id: 'htmlTags', name: 'Убрать HTML теги', description: 'Удаляет все HTML теги из текста', category: 'markup', enabled: false },
  { id: 'htmlEntities', name: 'Декодировать HTML сущности', description: 'Конвертирует &amp; &lt; &gt; в обычные символы', category: 'markup', enabled: false },
  { id: 'markdown', name: 'Убрать Markdown разметку', description: 'Удаляет символы Markdown разметки', category: 'markup', enabled: false },
  
  // Языковые фильтры
  { id: 'onlyRussian', name: 'Оставить только русские буквы', description: 'Удаляет все символы кроме русских букв и пробелов', category: 'language', enabled: false },
  { id: 'onlyEnglish', name: 'Оставить только английские буквы', description: 'Удаляет все символы кроме английских букв и пробелов', category: 'language', enabled: false },
  { id: 'transliterate', name: 'Транслитерация (рус → лат)', description: 'Конвертирует русские буквы в латинские', category: 'language', enabled: false },
  
  // Дополнительные операции
  { id: 'emails', name: 'Убрать email адреса', description: 'Удаляет все email адреса из текста', category: 'extra', enabled: false },
  { id: 'urls', name: 'Убрать URL ссылки', description: 'Удаляет все веб-ссылки из текста', category: 'extra', enabled: false },
  { id: 'duplicateLines', name: 'Убрать дублирующиеся строки', description: 'Удаляет повторяющиеся строки', category: 'extra', enabled: false },
  { id: 'emptyLines', name: 'Убрать пустые строки', description: 'Удаляет все пустые строки', category: 'extra', enabled: false },
  { id: 'reverse', name: 'Обратить текст', description: 'Переворачивает текст задом наперед', category: 'extra', enabled: false }
]

const categories = {
  spaces: { name: 'Пробелы и отступы', icon: '📏' },
  symbols: { name: 'Символы и знаки', icon: '🔣' },
  format: { name: 'Форматирование', icon: '🔤' },
  markup: { name: 'HTML и разметка', icon: '🏷️' },
  language: { name: 'Языковые фильтры', icon: '🌐' },
  extra: { name: 'Дополнительные', icon: '⚡' }
}

const transliterationMap: { [key: string]: string } = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
  'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
  'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
  'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
  'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
}

export default function TextCleaner() {
  const { theme } = useThemeStore()
  const [inputText, setInputText] = useState('')
  const [outputText, setOutputText] = useState('')
  const [operations, setOperations] = useState<CleaningOperation[]>(cleaningOperations)
  const [copied, setCopied] = useState(false)
  const [inputStats, setInputStats] = useState<TextStats>({ characters: 0, charactersNoSpaces: 0, words: 0, lines: 0, paragraphs: 0 })
  const [outputStats, setOutputStats] = useState<TextStats>({ characters: 0, charactersNoSpaces: 0, words: 0, lines: 0, paragraphs: 0 })
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  // Загрузка настроек из localStorage
  useEffect(() => {
    const savedOperations = localStorage.getItem('text-cleaner-operations')
    if (savedOperations) {
      setOperations(JSON.parse(savedOperations))
    }
  }, [])

  // Сохранение настроек в localStorage
  useEffect(() => {
    localStorage.setItem('text-cleaner-operations', JSON.stringify(operations))
  }, [operations])

  // Подсчет статистики
  const calculateStats = (text: string): TextStats => {
    const characters = text.length
    const charactersNoSpaces = text.replace(/\s/g, '').length
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    const lines = text ? text.split('\n').length : 0
    const paragraphs = text.trim() ? text.trim().split(/\n\s*\n/).length : 0
    
    return { characters, charactersNoSpaces, words, lines, paragraphs }
  }

  // Обновление статистики при изменении текста
  useEffect(() => {
    setInputStats(calculateStats(inputText))
  }, [inputText])

  useEffect(() => {
    setOutputStats(calculateStats(outputText))
  }, [outputText])

  // Применение операций очистки
  const applyCleaningOperations = () => {
    let result = inputText
    const enabledOperations = operations.filter(op => op.enabled)

    enabledOperations.forEach(operation => {
      switch (operation.id) {
        case 'trim':
          result = result.trim()
          break
        case 'extraSpaces':
          result = result.replace(/\s+/g, ' ')
          break
        case 'extraLines':
          result = result.replace(/\n\s*\n\s*\n/g, '\n\n')
          break
        case 'tabs':
          result = result.replace(/\t/g, '    ')
          break
        case 'lineSpaces':
          result = result.replace(/^\s+/gm, '')
          break
        case 'punctuation':
          result = result.replace(/[.,;:!?'"()[\]{}\-–—]/g, '')
          break
        case 'numbers':
          result = result.replace(/\d/g, '')
          break
        case 'specialChars':
          result = result.replace(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/g, '')
          break
        case 'brackets':
          result = result.replace(/\([^)]*\)/g, '').replace(/\[[^\]]*\]/g, '').replace(/\{[^}]*\}/g, '')
          break
        case 'quotes':
          result = result.replace(/['"«»„"]/g, '')
          break
        case 'lowercase':
          result = result.toLowerCase()
          break
        case 'uppercase':
          result = result.toUpperCase()
          break
        case 'capitalize':
          result = result.replace(/\b\w/g, l => l.toUpperCase())
          break
        case 'sentence':
          result = result.replace(/(^|\. )\w/g, l => l.toUpperCase())
          break
        case 'htmlTags':
          result = result.replace(/<[^>]*>/g, '')
          break
        case 'htmlEntities':
          result = result
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&nbsp;/g, ' ')
          break
        case 'markdown':
          result = result
            .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1')
            .replace(/`([^`]+)`/g, '$1')
            .replace(/^#+\s*/gm, '')
            .replace(/^\s*[-*+]\s*/gm, '')
            .replace(/^\s*\d+\.\s*/gm, '')
          break
        case 'onlyRussian':
          result = result.replace(/[^а-яё\s]/gi, '')
          break
        case 'onlyEnglish':
          result = result.replace(/[^a-z\s]/gi, '')
          break
        case 'transliterate':
          result = result.toLowerCase().split('').map(char => 
            transliterationMap[char] !== undefined ? transliterationMap[char] : char
          ).join('')
          break
        case 'emails':
          result = result.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '')
          break
        case 'urls':
          result = result.replace(/https?:\/\/[^\s]+/g, '')
          break
        case 'duplicateLines':
          const lines = result.split('\n')
          const uniqueLines = [...new Set(lines)]
          result = uniqueLines.join('\n')
          break
        case 'emptyLines':
          result = result.replace(/^\s*\n/gm, '')
          break
        case 'reverse':
          result = result.split('').reverse().join('')
          break
      }
    })

    setOutputText(result)
  }

  // Автоматическое применение при изменении операций или текста
  useEffect(() => {
    if (inputText) {
      applyCleaningOperations()
    } else {
      setOutputText('')
    }
  }, [inputText, operations])

  const toggleOperation = (id: string) => {
    setOperations(prev => prev.map(op => 
      op.id === id ? { ...op, enabled: !op.enabled } : op
    ))
  }

  const toggleCategory = (category: string) => {
    const categoryOperations = operations.filter(op => op.category === category)
    const allEnabled = categoryOperations.every(op => op.enabled)
    
    setOperations(prev => prev.map(op => 
      op.category === category ? { ...op, enabled: !allEnabled } : op
    ))
  }

  const resetOperations = () => {
    setOperations(prev => prev.map(op => ({ ...op, enabled: false })))
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(outputText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadText = () => {
    const blob = new Blob([outputText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cleaned-text.txt'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const filteredOperations = selectedCategory === 'all' 
    ? operations 
    : operations.filter(op => op.category === selectedCategory)

  const enabledCount = operations.filter(op => op.enabled).length

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-purple-50 via-white to-pink-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/text" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-purple-400 hover:bg-gray-800'
              : 'text-purple-600 hover:bg-purple-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к текстовым инструментам
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <Trash2 className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
            </div>
            <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Очистка текста
            </h1>
            <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Мощный инструмент для очистки и форматирования текста с 25+ операциями
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="text-cleaner"
              toolName="Очистка текста"
              category="text"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Панель операций */}
          <div className={`p-6 rounded-2xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Операции очистки
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={resetOperations}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark' ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  title="Сбросить все"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className={`mb-4 p-3 rounded-lg ${
              theme === 'dark' ? 'bg-purple-900/30 border border-purple-700' : 'bg-purple-50 border border-purple-200'
            }`}>
              <p className={`text-sm ${theme === 'dark' ? 'text-purple-300' : 'text-purple-700'}`}>
                Активно операций: <span className="font-bold">{enabledCount}</span>
              </p>
            </div>

            {/* Фильтр по категориям */}
            <div className="mb-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
              >
                <option value="all">Все категории</option>
                {Object.entries(categories).map(([key, category]) => (
                  <option key={key} value={key}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Список операций */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {Object.entries(categories).map(([categoryKey, category]) => {
                if (selectedCategory !== 'all' && selectedCategory !== categoryKey) return null
                
                const categoryOps = operations.filter(op => op.category === categoryKey)
                const categoryEnabled = categoryOps.every(op => op.enabled)
                
                return (
                  <div key={categoryKey} className="space-y-2">
                    <button
                      onClick={() => toggleCategory(categoryKey)}
                      className={`w-full text-left p-2 rounded-lg border transition-colors ${
                        categoryEnabled
                          ? 'bg-purple-600 text-white border-purple-600'
                          : theme === 'dark'
                            ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {category.icon} {category.name}
                        </span>
                        <span className="text-sm">
                          {categoryOps.filter(op => op.enabled).length}/{categoryOps.length}
                        </span>
                      </div>
                    </button>
                    
                    {filteredOperations
                      .filter(op => op.category === categoryKey)
                      .map(operation => (
                        <div key={operation.id} className="ml-4">
                          <button
                            onClick={() => toggleOperation(operation.id)}
                            className={`w-full text-left p-3 rounded-lg border transition-colors ${
                              operation.enabled
                                ? 'bg-purple-600 text-white border-purple-600'
                                : theme === 'dark'
                                  ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-sm">{operation.name}</p>
                                <p className={`text-xs mt-1 ${
                                  operation.enabled 
                                    ? 'text-purple-100' 
                                    : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                }`}>
                                  {operation.description}
                                </p>
                              </div>
                              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                operation.enabled 
                                  ? 'bg-white border-white' 
                                  : theme === 'dark' ? 'border-gray-500' : 'border-gray-400'
                              }`}>
                                {operation.enabled && (
                                  <Check className="w-3 h-3 text-purple-600" />
                                )}
                              </div>
                            </div>
                          </button>
                        </div>
                      ))}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Текстовые поля */}
          <div className="lg:col-span-2 space-y-6">
            {/* Исходный текст */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Исходный текст
              </h2>
              
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Вставьте или введите текст для очистки..."
                className={`w-full h-64 px-4 py-3 rounded-lg border resize-none transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
              />
              
              <div className={`mt-4 p-3 rounded-lg ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Символов:</p>
                    <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {inputStats.characters}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Без пробелов:</p>
                    <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {inputStats.charactersNoSpaces}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Слов:</p>
                    <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {inputStats.words}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Строк:</p>
                    <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {inputStats.lines}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Абзацев:</p>
                    <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {inputStats.paragraphs}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Очищенный текст */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Очищенный текст
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    disabled={!outputText}
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                      outputText
                        ? 'bg-purple-600 hover:bg-purple-700 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Скопировано!' : 'Копировать'}
                  </button>
                  <button
                    onClick={downloadText}
                    disabled={!outputText}
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                      outputText
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    Скачать
                  </button>
                </div>
              </div>
              
              <textarea
                value={outputText}
                readOnly
                placeholder="Результат очистки появится здесь..."
                className={`w-full h-64 px-4 py-3 rounded-lg border resize-none ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-gray-50 border-gray-300 text-gray-900'
                }`}
              />
              
              <div className={`mt-4 p-3 rounded-lg ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Символов:</p>
                    <p className={`font-bold ${
                      outputStats.characters < inputStats.characters 
                        ? 'text-green-500' 
                        : theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {outputStats.characters}
                      {inputStats.characters > 0 && (
                        <span className="text-xs ml-1">
                          ({outputStats.characters - inputStats.characters > 0 ? '+' : ''}
                          {outputStats.characters - inputStats.characters})
                        </span>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Без пробелов:</p>
                    <p className={`font-bold ${
                      outputStats.charactersNoSpaces < inputStats.charactersNoSpaces 
                        ? 'text-green-500' 
                        : theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {outputStats.charactersNoSpaces}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Слов:</p>
                    <p className={`font-bold ${
                      outputStats.words < inputStats.words 
                        ? 'text-green-500' 
                        : theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {outputStats.words}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Строк:</p>
                    <p className={`font-bold ${
                      outputStats.lines < inputStats.lines 
                        ? 'text-green-500' 
                        : theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {outputStats.lines}
                    </p>
                  </div>
                  <div>
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Абзацев:</p>
                    <p className={`font-bold ${
                      outputStats.paragraphs < inputStats.paragraphs 
                        ? 'text-green-500' 
                        : theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {outputStats.paragraphs}
                    </p>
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