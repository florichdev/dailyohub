import { useState, useEffect } from 'react'
import { ArrowLeft, ArrowUpDown, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

type SpeedUnit = 'mps' | 'kmh' | 'mph' | 'fps' | 'knots' | 'mach'

interface SpeedUnitInfo {
  name: string
  symbol: string
  description: string
  toMPS: number // коэффициент для перевода в м/с
}

const SPEED_UNITS: Record<SpeedUnit, SpeedUnitInfo> = {
  mps: {
    name: 'Метры в секунду',
    symbol: 'м/с',
    description: 'Базовая единица скорости в СИ',
    toMPS: 1
  },
  kmh: {
    name: 'Километры в час',
    symbol: 'км/ч',
    description: 'Наиболее распространенная единица',
    toMPS: 1 / 3.6
  },
  mph: {
    name: 'Мили в час',
    symbol: 'миль/ч',
    description: 'Используется в США и Великобритании',
    toMPS: 0.44704
  },
  fps: {
    name: 'Футы в секунду',
    symbol: 'фт/с',
    description: 'Американская система измерений',
    toMPS: 0.3048
  },
  knots: {
    name: 'Узлы',
    symbol: 'уз',
    description: 'Морская и авиационная навигация',
    toMPS: 0.514444
  },
  mach: {
    name: 'Число Маха',
    symbol: 'M',
    description: 'Скорость звука (≈343 м/с при 20°C)',
    toMPS: 343
  }
}

const SPEED_EXAMPLES = [
  { name: 'Пешеход', speed: 1.4, unit: 'mps' as SpeedUnit },
  { name: 'Велосипедист', speed: 20, unit: 'kmh' as SpeedUnit },
  { name: 'Автомобиль в городе', speed: 60, unit: 'kmh' as SpeedUnit },
  { name: 'Автомобиль на трассе', speed: 120, unit: 'kmh' as SpeedUnit },
  { name: 'Поезд', speed: 200, unit: 'kmh' as SpeedUnit },
  { name: 'Самолет (крейсерская)', speed: 900, unit: 'kmh' as SpeedUnit },
  { name: 'Скорость звука', speed: 1, unit: 'mach' as SpeedUnit },
  { name: 'Истребитель', speed: 2.5, unit: 'mach' as SpeedUnit }
]

export default function SpeedConverter() {
  const { theme } = useThemeStore()
  const [inputValue, setInputValue] = useState<string>('100')
  const [fromUnit, setFromUnit] = useState<SpeedUnit>('kmh')
  const [toUnit, setToUnit] = useState<SpeedUnit>('mps')
  const [result, setResult] = useState<number | null>(null)

  const convertSpeed = (value: number, from: SpeedUnit, to: SpeedUnit): number => {
    if (from === to) return value
    
    // Сначала конвертируем в м/с
    const mps = value * SPEED_UNITS[from].toMPS
    
    // Затем из м/с в целевую единицу
    return mps / SPEED_UNITS[to].toMPS
  }

  useEffect(() => {
    const value = parseFloat(inputValue)
    if (!isNaN(value)) {
      const converted = convertSpeed(value, fromUnit, toUnit)
      setResult(converted)
    } else {
      setResult(null)
    }
  }, [inputValue, fromUnit, toUnit])

  const swapUnits = () => {
    setFromUnit(toUnit)
    setToUnit(fromUnit)
  }

  const setExample = (example: typeof SPEED_EXAMPLES[0]) => {
    setInputValue(example.speed.toString())
    setFromUnit(example.unit)
  }

  const formatResult = (value: number): string => {
    if (value < 0.001) return value.toExponential(3)
    if (value < 1) return value.toFixed(4)
    if (value < 10) return value.toFixed(3)
    if (value < 100) return value.toFixed(2)
    if (value < 1000) return value.toFixed(1)
    return Math.round(value).toLocaleString()
  }

  const getSpeedCategory = (mps: number): { category: string; color: string; description: string } => {
    if (mps < 1) return { 
      category: 'Очень медленно', 
      color: 'text-blue-600 dark:text-blue-400',
      description: 'Скорость пешехода'
    }
    if (mps < 10) return { 
      category: 'Медленно', 
      color: 'text-green-600 dark:text-green-400',
      description: 'Скорость велосипеда'
    }
    if (mps < 30) return { 
      category: 'Умеренно', 
      color: 'text-yellow-600 dark:text-yellow-400',
      description: 'Скорость автомобиля'
    }
    if (mps < 100) return { 
      category: 'Быстро', 
      color: 'text-orange-600 dark:text-orange-400',
      description: 'Скорость поезда'
    }
    if (mps < 343) return { 
      category: 'Очень быстро', 
      color: 'text-red-600 dark:text-red-400',
      description: 'Скорость самолета'
    }
    return { 
      category: 'Сверхзвуковая', 
      color: 'text-purple-600 dark:text-purple-400',
      description: 'Быстрее звука'
    }
  }

  const currentSpeedMPS = result ? convertSpeed(parseFloat(inputValue), fromUnit, 'mps') : 0
  const speedCategory = getSpeedCategory(currentSpeedMPS)

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/converters" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к конвертерам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Конвертер скорости
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Перевод между различными единицами измерения скорости
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="speed-converter"
            toolName="Конвертер скорости"
            category="converters"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основной конвертер */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              <div className="space-y-6">
                {/* Поле ввода */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Значение скорости
                  </label>
                  <input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="Введите значение"
                    step="any"
                  />
                </div>

                {/* Выбор единиц */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Из единицы
                    </label>
                    <select
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value as SpeedUnit)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-gray-100' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      {Object.entries(SPEED_UNITS).map(([key, unit]) => (
                        <option key={key} value={key}>
                          {unit.name} ({unit.symbol})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-center">
                    <button
                      onClick={swapUnits}
                      className={`p-3 rounded-full transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                      title="Поменять единицы местами"
                    >
                      <ArrowUpDown className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      В единицу
                    </label>
                    <select
                      value={toUnit}
                      onChange={(e) => setToUnit(e.target.value as SpeedUnit)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-gray-100' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      {Object.entries(SPEED_UNITS).map(([key, unit]) => (
                        <option key={key} value={key}>
                          {unit.name} ({unit.symbol})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Результат */}
                {result !== null && (
                  <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className="text-center">
                      <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatResult(result)} {SPEED_UNITS[toUnit].symbol}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {inputValue} {SPEED_UNITS[fromUnit].symbol} = {formatResult(result)} {SPEED_UNITS[toUnit].symbol}
                      </div>
                      
                      {/* Категория скорости */}
                      <div className={`mt-4 p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-600' : 'bg-white'}`}>
                        <div className={`font-semibold ${speedCategory.color}`}>
                          {speedCategory.category}
                        </div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          {speedCategory.description}
                        </div>
                        <div className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                          {formatResult(currentSpeedMPS)} м/с
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Все единицы */}
                {result !== null && (
                  <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                      Во всех единицах
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Object.entries(SPEED_UNITS).map(([key, unit]) => {
                        const converted = convertSpeed(parseFloat(inputValue), fromUnit, key as SpeedUnit)
                        return (
                          <div key={key} className="flex justify-between items-center">
                            <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                              {unit.name}:
                            </span>
                            <span className={`font-mono ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                              {formatResult(converted)} {unit.symbol}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Боковая панель */}
          <div className="space-y-6">
            {/* Примеры скоростей */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                <Zap className="w-5 h-5" />
                <span>Примеры скоростей</span>
              </h3>
              <div className="space-y-3">
                {SPEED_EXAMPLES.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setExample(example)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'hover:bg-gray-700 text-gray-300 hover:text-gray-100'
                        : 'hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{example.name}</span>
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {example.speed} {SPEED_UNITS[example.unit].symbol}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Информация о единицах */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                О единицах измерения
              </h3>
              <div className={`space-y-4 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <div>
                  <div className="font-medium">Метр в секунду (м/с)</div>
                  <div>Основная единица скорости в системе СИ</div>
                </div>
                <div>
                  <div className="font-medium">Километр в час (км/ч)</div>
                  <div>Самая распространенная единица в повседневной жизни</div>
                </div>
                <div>
                  <div className="font-medium">Узел (уз)</div>
                  <div>1 узел = 1 морская миля в час ≈ 1.852 км/ч</div>
                </div>
                <div>
                  <div className="font-medium">Число Маха (M)</div>
                  <div>Отношение скорости к скорости звука</div>
                </div>
              </div>
            </div>

            {/* Формулы перевода */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Быстрые формулы
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <div>
                  <div className="font-medium">км/ч → м/с:</div>
                  <div className="font-mono">разделить на 3.6</div>
                </div>
                <div>
                  <div className="font-medium">м/с → км/ч:</div>
                  <div className="font-mono">умножить на 3.6</div>
                </div>
                <div>
                  <div className="font-medium">миль/ч → км/ч:</div>
                  <div className="font-mono">умножить на 1.609</div>
                </div>
                <div>
                  <div className="font-medium">узлы → км/ч:</div>
                  <div className="font-mono">умножить на 1.852</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}