import { useState } from 'react'
import { ArrowLeft, User, RefreshCw, Copy, Check, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

type NicknameStyle = 'cool' | 'cute' | 'gaming' | 'fantasy' | 'tech' | 'random'

interface GeneratorSettings {
  style: NicknameStyle
  includeNumbers: boolean
  includeSymbols: boolean
  minLength: number
  maxLength: number
  count: number
}

const NICKNAME_PARTS = {
  cool: {
    prefixes: ['Dark', 'Shadow', 'Night', 'Storm', 'Fire', 'Ice', 'Steel', 'Cyber', 'Neon', 'Void', 'Phantom', 'Raven'],
    suffixes: ['Wolf', 'Hawk', 'Storm', 'Blade', 'Fire', 'Shadow', 'Hunter', 'Rider', 'Master', 'Lord', 'King', 'Ace']
  },
  cute: {
    prefixes: ['Sweet', 'Cute', 'Little', 'Tiny', 'Fluffy', 'Soft', 'Pink', 'Sugar', 'Honey', 'Angel', 'Star', 'Moon'],
    suffixes: ['Bunny', 'Kitty', 'Puppy', 'Bear', 'Panda', 'Cookie', 'Cake', 'Pie', 'Heart', 'Dream', 'Smile', 'Joy']
  },
  gaming: {
    prefixes: ['Pro', 'Elite', 'Master', 'Legend', 'Epic', 'Ultra', 'Mega', 'Super', 'Hyper', 'Alpha', 'Beta', 'Omega'],
    suffixes: ['Gamer', 'Player', 'Slayer', 'Killer', 'Sniper', 'Warrior', 'Fighter', 'Champion', 'Hero', 'Boss', 'God', 'King']
  },
  fantasy: {
    prefixes: ['Ancient', 'Mystic', 'Magic', 'Elder', 'Dragon', 'Phoenix', 'Crystal', 'Golden', 'Silver', 'Royal', 'Divine', 'Sacred'],
    suffixes: ['Mage', 'Wizard', 'Knight', 'Dragon', 'Phoenix', 'Elf', 'Dwarf', 'Guardian', 'Keeper', 'Sage', 'Oracle', 'Spirit']
  },
  tech: {
    prefixes: ['Cyber', 'Digital', 'Quantum', 'Neural', 'Binary', 'Matrix', 'Pixel', 'Code', 'Data', 'Nano', 'Micro', 'Macro'],
    suffixes: ['Bot', 'Core', 'Byte', 'Bit', 'Code', 'Tech', 'Sys', 'Net', 'Web', 'Link', 'Node', 'Hub']
  },
  random: {
    prefixes: ['Cool', 'Super', 'Mega', 'Ultra', 'Epic', 'Awesome', 'Amazing', 'Fantastic', 'Incredible', 'Wonderful'],
    suffixes: ['Star', 'Moon', 'Sun', 'Sky', 'Ocean', 'Mountain', 'River', 'Forest', 'Wind', 'Thunder', 'Lightning', 'Rainbow']
  }
}

const SYMBOLS = ['_', '-', '.', 'x', 'X']
const NUMBERS = ['1', '2', '3', '7', '8', '9', '0', '13', '21', '69', '77', '88', '99', '123', '777', '2023']

const DEFAULT_SETTINGS: GeneratorSettings = {
  style: 'cool',
  includeNumbers: false,
  includeSymbols: false,
  minLength: 6,
  maxLength: 15,
  count: 10
}

export default function NicknameGenerator() {
  const { theme } = useThemeStore()
  const [settings, setSettings] = useState<GeneratorSettings>(DEFAULT_SETTINGS)
  const [nicknames, setNicknames] = useState<string[]>([])
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const generateNicknames = () => {
    const { style, includeNumbers, includeSymbols, minLength, maxLength, count } = settings
    const parts = NICKNAME_PARTS[style]
    const generated: string[] = []

    for (let i = 0; i < count; i++) {
      let nickname = ''
      
      // Базовое имя
      const prefix = parts.prefixes[Math.floor(Math.random() * parts.prefixes.length)]
      const suffix = parts.suffixes[Math.floor(Math.random() * parts.suffixes.length)]
      
      // Различные варианты комбинирования
      const combinationTypes = [
        () => prefix + suffix,
        () => prefix + (includeSymbols ? SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)] : '') + suffix,
        () => prefix.toLowerCase() + suffix.toLowerCase(),
        () => prefix.toUpperCase() + suffix.toUpperCase(),
        () => prefix + suffix.toLowerCase(),
        () => prefix.toLowerCase() + suffix
      ]
      
      nickname = combinationTypes[Math.floor(Math.random() * combinationTypes.length)]()
      
      // Добавляем числа
      if (includeNumbers && Math.random() > 0.5) {
        const number = NUMBERS[Math.floor(Math.random() * NUMBERS.length)]
        const position = Math.random()
        if (position < 0.3) {
          nickname = number + nickname // В начале
        } else if (position < 0.7) {
          nickname = nickname + number // В конце
        } else {
          // В середине
          const mid = Math.floor(nickname.length / 2)
          nickname = nickname.slice(0, mid) + number + nickname.slice(mid)
        }
      }
      
      // Добавляем символы
      if (includeSymbols && Math.random() > 0.6) {
        const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
        if (Math.random() > 0.5) {
          nickname = nickname + symbol + Math.floor(Math.random() * 100)
        }
      }
      
      // Проверяем длину
      if (nickname.length >= minLength && nickname.length <= maxLength) {
        generated.push(nickname)
      } else if (generated.length < count) {
        i-- // Повторяем итерацию
      }
    }
    
    setNicknames(generated)
  }

  const copyNickname = async (nickname: string, index: number) => {
    try {
      await navigator.clipboard.writeText(nickname)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {
      console.error('Ошибка копирования:', err)
    }
  }

  const styleOptions = [
    { value: 'cool', label: 'Крутые', description: 'Dark, Shadow, Storm' },
    { value: 'cute', label: 'Милые', description: 'Sweet, Fluffy, Angel' },
    { value: 'gaming', label: 'Игровые', description: 'Pro, Elite, Legend' },
    { value: 'fantasy', label: 'Фэнтези', description: 'Mystic, Dragon, Wizard' },
    { value: 'tech', label: 'Технические', description: 'Cyber, Digital, Quantum' },
    { value: 'random', label: 'Случайные', description: 'Разные стили' }
  ]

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
          <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-indigo-900' : 'bg-indigo-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
            <User className={`w-8 h-8 ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
          </div>
          <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Генератор никнеймов
          </h1>
          <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Создание уникальных имен для игр, соцсетей и форумов
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="nickname-generator"
            toolName="Генератор никнеймов"
            category="text"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Настройки генератора */}
          <div className="lg:col-span-1">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h2 className={`text-xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Настройки
              </h2>
              
              <div className="space-y-6">
                {/* Стиль */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Стиль никнеймов
                  </label>
                  <div className="space-y-2">
                    {styleOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSettings(prev => ({ ...prev, style: option.value as NicknameStyle }))}
                        className={`w-full text-left p-3 rounded-lg border-2 transition-colors ${
                          settings.style === option.value
                            ? 'border-primary-500 bg-primary-900/20 text-primary-400 dark:bg-primary-900/20 dark:text-primary-400'
                            : theme === 'dark'
                              ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className="font-medium">{option.label}</div>
                        <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                          {option.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Дополнительные опции */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Дополнительно
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.includeNumbers}
                        onChange={(e) => setSettings(prev => ({ ...prev, includeNumbers: e.target.checked }))}
                        className="mr-3"
                      />
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Включать цифры
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.includeSymbols}
                        onChange={(e) => setSettings(prev => ({ ...prev, includeSymbols: e.target.checked }))}
                        className="mr-3"
                      />
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Включать символы (_ - . x)
                      </span>
                    </label>
                  </div>
                </div>

                {/* Длина */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Минимальная длина: {settings.minLength}
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="20"
                    value={settings.minLength}
                    onChange={(e) => setSettings(prev => ({ ...prev, minLength: parseInt(e.target.value) }))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Максимальная длина: {settings.maxLength}
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="25"
                    value={settings.maxLength}
                    onChange={(e) => setSettings(prev => ({ ...prev, maxLength: parseInt(e.target.value) }))}
                    className="w-full"
                  />
                </div>

                {/* Количество */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Количество никнеймов
                  </label>
                  <select
                    value={settings.count}
                    onChange={(e) => setSettings(prev => ({ ...prev, count: parseInt(e.target.value) }))}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value={5}>5 никнеймов</option>
                    <option value={10}>10 никнеймов</option>
                    <option value={15}>15 никнеймов</option>
                    <option value={20}>20 никнеймов</option>
                  </select>
                </div>

                <button
                  onClick={generateNicknames}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Генерировать</span>
                </button>
              </div>
            </div>
          </div>

          {/* Результаты */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                  Сгенерированные никнеймы
                </h2>
                {nicknames.length > 0 && (
                  <button
                    onClick={generateNicknames}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Обновить</span>
                  </button>
                )}
              </div>

              {nicknames.length === 0 ? (
                <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Нажмите "Генерировать" чтобы создать никнеймы</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {nicknames.map((nickname, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <span className={`font-mono text-lg ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {nickname}
                      </span>
                      <button
                        onClick={() => copyNickname(nickname, index)}
                        className={`p-2 rounded-lg transition-colors ${
                          copiedIndex === index
                            ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                            : theme === 'dark'
                              ? 'hover:bg-gray-600 text-gray-400 hover:text-gray-200'
                              : 'hover:bg-gray-200 text-gray-500 hover:text-gray-700'
                        }`}
                        title="Копировать"
                      >
                        {copiedIndex === index ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Советы */}
            <div className={`mt-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Советы по выбору никнейма
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>• Проверьте доступность никнейма на нужных платформах</p>
                <p>• Избегайте слишком сложных символов и цифр</p>
                <p>• Выбирайте запоминающиеся и легко произносимые варианты</p>
                <p>• Учитывайте контекст использования (игры, соцсети, форумы)</p>
                <p>• Не используйте личную информацию в никнейме</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}