import { useState, useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton'
import { useThemeStore } from '@/stores/useThemeStore'

type TemperatureUnit = 'celsius' | 'fahrenheit' | 'kelvin'

interface Temperature {
  celsius: number
  fahrenheit: number
  kelvin: number
}

export default function TemperatureConverter() {
  const { theme } = useThemeStore()
  const [inputValue, setInputValue] = useState<string>('')
  const [inputUnit, setInputUnit] = useState<TemperatureUnit>('celsius')
  const [temperatures, setTemperatures] = useState<Temperature | null>(null)

  const convertTemperature = (value: number, fromUnit: TemperatureUnit): Temperature => {
    let celsius: number

    // Сначала конвертируем в Цельсий
    switch (fromUnit) {
      case 'celsius':
        celsius = value
        break
      case 'fahrenheit':
        celsius = (value - 32) * 5 / 9
        break
      case 'kelvin':
        celsius = value - 273.15
        break
    }

    // Затем из Цельсия в остальные единицы
    return {
      celsius: Math.round(celsius * 100) / 100,
      fahrenheit: Math.round((celsius * 9 / 5 + 32) * 100) / 100,
      kelvin: Math.round((celsius + 273.15) * 100) / 100
    }
  }

  useEffect(() => {
    const value = parseFloat(inputValue)
    if (!isNaN(value)) {
      setTemperatures(convertTemperature(value, inputUnit))
    } else {
      setTemperatures(null)
    }
  }, [inputValue, inputUnit])

  const getTemperatureDescription = (celsius: number): string => {
    if (celsius < -40) return 'Экстремально холодно'
    if (celsius < -20) return 'Очень холодно'
    if (celsius < 0) return 'Холодно, ниже нуля'
    if (celsius < 10) return 'Прохладно'
    if (celsius < 20) return 'Умеренно'
    if (celsius < 30) return 'Тепло'
    if (celsius < 40) return 'Жарко'
    return 'Экстремально жарко'
  }

  const getTemperatureColor = (celsius: number): string => {
    if (celsius < -20) return 'text-blue-800'
    if (celsius < 0) return 'text-blue-600'
    if (celsius < 10) return 'text-cyan-600'
    if (celsius < 20) return 'text-green-600'
    if (celsius < 30) return 'text-yellow-600'
    if (celsius < 40) return 'text-orange-600'
    return 'text-red-600'
  }

  const commonTemperatures = [
    { name: 'Абсолютный ноль', celsius: -273.15 },
    { name: 'Замерзание воды', celsius: 0 },
    { name: 'Комнатная температура', celsius: 20 },
    { name: 'Температура тела', celsius: 36.6 },
    { name: 'Кипение воды', celsius: 100 },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/converters" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к конвертерам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Конвертер температуры
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Перевод между Цельсием, Фаренгейтом и Кельвином
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="temperature-converter"
            toolName="Конвертер температуры"
            category="converters"
          />
        </div>
      </div>

      <div className={`max-w-2xl mx-auto ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-8`}>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Введите температуру
            </label>
            <div className="flex space-x-2">
              <input
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Введите значение"
                step="0.01"
              />
              <select
                value={inputUnit}
                onChange={(e) => setInputUnit(e.target.value as TemperatureUnit)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="celsius">°C (Цельсий)</option>
                <option value="fahrenheit">°F (Фаренгейт)</option>
                <option value="kelvin">K (Кельвин)</option>
              </select>
            </div>
          </div>

          {temperatures && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
                  <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>Цельсий</h3>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                    {temperatures.celsius}°C
                  </div>
                </div>
                <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'}`}>
                  <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>Фаренгейт</h3>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                    {temperatures.fahrenheit}°F
                  </div>
                </div>
                <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-purple-900/20 border-purple-800' : 'bg-purple-50 border-purple-200'}`}>
                  <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-purple-300' : 'text-purple-800'}`}>Кельвин</h3>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                    {temperatures.kelvin}K
                  </div>
                </div>
              </div>

              <div className={`text-center p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <div className={`text-lg font-semibold ${getTemperatureColor(temperatures.celsius)}`}>
                  {getTemperatureDescription(temperatures.celsius)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Справочные температуры</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {commonTemperatures.map((temp, index) => {
            const converted = convertTemperature(temp.celsius, 'celsius')
            return (
              <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-2">{temp.name}</h3>
                <div className="space-y-1 text-sm">
                  <div>{converted.celsius}°C</div>
                  <div>{converted.fahrenheit}°F</div>
                  <div>{converted.kelvin}K</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Формулы конвертации</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Из Цельсия</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div>°F = °C × 9/5 + 32</div>
              <div>K = °C + 273.15</div>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Из Фаренгейта</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div>°C = (°F - 32) × 5/9</div>
              <div>K = (°F - 32) × 5/9 + 273.15</div>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Из Кельвина</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div>°C = K - 273.15</div>
              <div>°F = (K - 273.15) × 9/5 + 32</div>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Интересные факты</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div>-40°C = -40°F</div>
              <div>0K = абсолютный ноль</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}