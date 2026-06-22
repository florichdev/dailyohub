import { useState } from 'react'
import { ArrowLeft, BarChart3, Plus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton'
import { useThemeStore } from '@/stores/useThemeStore'

interface Statistics {
  mean: number
  median: number
  mode: number[]
  range: number
  sum: number
  count: number
  min: number
  max: number
  variance: number
  standardDeviation: number
}

export default function AverageCalculator() {
  const { theme } = useThemeStore()
  const [numbers, setNumbers] = useState<string[]>([''])
  const [results, setResults] = useState<Statistics | null>(null)

  const addNumber = () => {
    setNumbers([...numbers, ''])
  }

  const removeNumber = (index: number) => {
    if (numbers.length > 1) {
      const newNumbers = numbers.filter((_, i) => i !== index)
      setNumbers(newNumbers)
    }
  }

  const updateNumber = (index: number, value: string) => {
    const newNumbers = [...numbers]
    newNumbers[index] = value
    setNumbers(newNumbers)
  }

  const calculate = () => {
    const validNumbers = numbers
      .map(n => parseFloat(n))
      .filter(n => !isNaN(n))

    if (validNumbers.length === 0) {
      alert('Введите хотя бы одно число')
      return
    }

    // Сортируем для медианы
    const sorted = [...validNumbers].sort((a, b) => a - b)
    
    // Среднее арифметическое
    const sum = validNumbers.reduce((acc, num) => acc + num, 0)
    const mean = sum / validNumbers.length

    // Медиана
    let median: number
    const mid = Math.floor(sorted.length / 2)
    if (sorted.length % 2 === 0) {
      median = (sorted[mid - 1] + sorted[mid]) / 2
    } else {
      median = sorted[mid]
    }

    // Мода
    const frequency: { [key: number]: number } = {}
    validNumbers.forEach(num => {
      frequency[num] = (frequency[num] || 0) + 1
    })
    
    const maxFreq = Math.max(...Object.values(frequency))
    const mode = Object.keys(frequency)
      .filter(key => frequency[parseFloat(key)] === maxFreq)
      .map(key => parseFloat(key))

    // Размах
    const min = Math.min(...validNumbers)
    const max = Math.max(...validNumbers)
    const range = max - min

    // Дисперсия и стандартное отклонение
    const variance = validNumbers.reduce((acc, num) => acc + Math.pow(num - mean, 2), 0) / validNumbers.length
    const standardDeviation = Math.sqrt(variance)

    setResults({
      mean,
      median,
      mode: maxFreq > 1 ? mode : [], // Мода только если есть повторения
      range,
      sum,
      count: validNumbers.length,
      min,
      max,
      variance,
      standardDeviation
    })
  }

  const loadSampleData = () => {
    setNumbers(['10', '15', '20', '25', '30', '35', '40'])
  }

  const clearAll = () => {
    setNumbers([''])
    setResults(null)
  }

  const formatNumber = (num: number) => {
    return num.toLocaleString('ru-RU', { 
      maximumFractionDigits: 4,
      minimumFractionDigits: 0
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/calculators" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к калькуляторам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex-1 text-center">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Среднее значение
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Расчёт среднего арифметического, медианы, моды и других статистических показателей
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="average-calculator"
            toolName="Калькулятор среднего"
            category="calculators"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Ввод данных */}
        <div className={`rounded-lg shadow-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>Введите числа</h2>
            <div className="flex space-x-2">
              <button
                onClick={loadSampleData}
                className={`text-sm transition-colors ${theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-700'}`}
              >
                Пример
              </button>
              <button
                onClick={clearAll}
                className={`text-sm transition-colors ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Очистить
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {numbers.map((number, index) => (
              <div key={index} className="flex items-center space-x-2">
                <span className={`text-sm w-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{index + 1}.</span>
                <input
                  type="number"
                  value={number}
                  onChange={(e) => updateNumber(index, e.target.value)}
                  placeholder="Введите число"
                  className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  step="any"
                />
                {numbers.length > 1 && (
                  <button
                    onClick={() => removeNumber(index)}
                    className={`p-2 transition-colors ${theme === 'dark' ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700'}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex space-x-3">
            <button
              onClick={addNumber}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors text-sm ${
                theme === 'dark'
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Добавить число</span>
            </button>
            
            <button
              onClick={calculate}
              className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Рассчитать
            </button>
          </div>
        </div>

        {/* Результаты */}
        <div className={`rounded-lg shadow-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>Результаты</h2>
          
          {results ? (
            <div className="space-y-6">
              {/* Основные показатели */}
              <div className="grid grid-cols-2 gap-4">
                <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
                  <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-800'}`}>Среднее</h3>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-600'}`}>
                    {formatNumber(results.mean)}
                  </div>
                </div>
                <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'}`}>
                  <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-800'}`}>Медиана</h3>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-300' : 'text-green-600'}`}>
                    {formatNumber(results.median)}
                  </div>
                </div>
              </div>

              {/* Мода */}
              <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-purple-900/20 border-purple-800' : 'bg-purple-50 border-purple-200'}`}>
                <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-800'}`}>Мода</h3>
                <div className={`text-lg font-bold ${theme === 'dark' ? 'text-purple-300' : 'text-purple-600'}`}>
                  {results.mode.length > 0 
                    ? results.mode.map(formatNumber).join(', ')
                    : 'Нет повторяющихся значений'
                  }
                </div>
              </div>

              {/* Дополнительная статистика */}
              <div className="space-y-3">
                <h3 className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>Дополнительная статистика</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Количество:</span>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{results.count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Сумма:</span>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{formatNumber(results.sum)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Минимум:</span>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{formatNumber(results.min)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Максимум:</span>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{formatNumber(results.max)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Размах:</span>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{formatNumber(results.range)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Дисперсия:</span>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{formatNumber(results.variance)}</span>
                  </div>
                  <div className="flex justify-between col-span-2">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Стандартное отклонение:</span>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{formatNumber(results.standardDeviation)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Введите числа и нажмите "Рассчитать" для получения результатов</p>
            </div>
          )}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>Объяснение показателей</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Среднее арифметическое</h3>
            <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Сумма всех значений, делённая на их количество. Показывает центральную тенденцию данных.
            </p>
            
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Медиана</h3>
            <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Значение, которое делит упорядоченный ряд пополам. Менее чувствительна к выбросам.
            </p>

            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Мода</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Наиболее часто встречающееся значение в наборе данных.
            </p>
          </div>
          <div>
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Размах</h3>
            <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Разность между максимальным и минимальным значениями. Показывает разброс данных.
            </p>
            
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Дисперсия</h3>
            <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Мера разброса значений относительно среднего арифметического.
            </p>

            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Стандартное отклонение</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Квадратный корень из дисперсии. Показывает типичное отклонение от среднего.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}