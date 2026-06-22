import { useState, useEffect } from 'react'
import { useSaveHistory } from '@/hooks/useSaveHistory'
import { ArrowLeft, Weight } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton'
import { useThemeStore } from '@/stores/useThemeStore'

export default function BMICalculator() {
  const { theme } = useThemeStore()
  const [weight, setWeight] = useState<string>('')
  const [height, setHeight] = useState<string>('')
  const [result, setResult] = useState<{
    bmi: number
    category: string
    description: string
    color: string
  } | null>(null)
  const { save } = useSaveHistory('bmi-calculator', 'Калькулятор ИМТ')

  useEffect(() => {
    if (!result) return
    save(
      { weight, height },
      { bmi: result.bmi, category: result.category, description: result.description }
    )
  }, [result, weight, height, save])

  const calculateBMI = () => {
    const weightNum = parseFloat(weight)
    const heightNum = parseFloat(height)

    if (!weightNum || !heightNum || weightNum <= 0 || heightNum <= 0) {
      alert('Пожалуйста, введите корректные значения веса и роста')
      return
    }

    const heightInMeters = heightNum / 100
    const bmi = weightNum / (heightInMeters * heightInMeters)

    let category = ''
    let description = ''
    let color = ''

    if (bmi < 18.5) {
      category = 'Недостаточный вес'
      description = 'Рекомендуется увеличить массу тела'
      color = 'text-blue-600'
    } else if (bmi < 25) {
      category = 'Нормальный вес'
      description = 'Ваш вес в пределах нормы'
      color = 'text-green-600'
    } else if (bmi < 30) {
      category = 'Избыточный вес'
      description = 'Рекомендуется снижение массы тела'
      color = 'text-yellow-600'
    } else if (bmi < 35) {
      category = 'Ожирение I степени'
      description = 'Необходимо снижение массы тела'
      color = 'text-orange-600'
    } else if (bmi < 40) {
      category = 'Ожирение II степени'
      description = 'Требуется медицинская консультация'
      color = 'text-red-600'
    } else {
      category = 'Ожирение III степени'
      description = 'Необходима срочная медицинская помощь'
      color = 'text-red-800'
    }

    setResult({
      bmi: Math.round(bmi * 10) / 10,
      category,
      description,
      color
    })
  }

  const getBMIPosition = (bmi: number) => {
    if (bmi < 18.5) return 10
    if (bmi < 25) return 30
    if (bmi < 30) return 50
    if (bmi < 35) return 70
    if (bmi < 40) return 85
    return 95
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/health" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к здоровью</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex-1 text-center">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Калькулятор ИМТ
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Рассчитайте индекс массы тела и узнайте свою весовую категорию
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="bmi-calculator"
            toolName="Калькулятор ИМТ"
            category="health"
          />
        </div>
      </div>

      <div className={`max-w-2xl mx-auto ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-8`}>
        <div className="space-y-6">
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Вес (кг)
            </label>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Введите ваш вес в килограммах"
              step="0.1"
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Рост (см)
            </label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Введите ваш рост в сантиметрах"
            />
          </div>

          <button
            onClick={calculateBMI}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Рассчитать ИМТ
          </button>

          {result && (
            <div className={`mt-6 p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="text-center mb-6">
                <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                  {result.bmi}
                </div>
                <div className={`text-xl font-semibold ${result.color} mb-2`}>
                  {result.category}
                </div>
                <div className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                  {result.description}
                </div>
              </div>

              {/* Шкала ИМТ */}
              <div className="mb-4">
                <div className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Шкала ИМТ</div>
                <div className="relative h-6 bg-gradient-to-r from-blue-400 via-green-400 via-yellow-400 via-orange-400 to-red-600 rounded-full">
                  <div 
                    className={`absolute top-0 w-3 h-6 rounded-full transform -translate-x-1/2 ${theme === 'dark' ? 'bg-gray-100' : 'bg-gray-800'}`}
                    style={{ left: `${getBMIPosition(result.bmi)}%` }}
                  />
                </div>
                <div className={`flex justify-between text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <span>18.5</span>
                  <span>25</span>
                  <span>30</span>
                  <span>35</span>
                  <span>40</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>Категории ИМТ</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
            <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-800'}`}>Недостаточный вес</h3>
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-blue-300' : 'text-blue-600'}`}>ИМТ менее 18.5</p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Рекомендуется увеличение массы тела</p>
          </div>
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'}`}>
            <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-800'}`}>Нормальный вес</h3>
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-green-300' : 'text-green-600'}`}>ИМТ 18.5-24.9</p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Оптимальный вес для здоровья</p>
          </div>
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-yellow-900/20 border-yellow-800' : 'bg-yellow-50 border-yellow-200'}`}>
            <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-800'}`}>Избыточный вес</h3>
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-600'}`}>ИМТ 25-29.9</p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Рекомендуется снижение веса</p>
          </div>
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-orange-900/20 border-orange-800' : 'bg-orange-50 border-orange-200'}`}>
            <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-800'}`}>Ожирение I степени</h3>
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-orange-300' : 'text-orange-600'}`}>ИМТ 30-34.9</p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Повышенный риск для здоровья</p>
          </div>
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'}`}>
            <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-red-400' : 'text-red-800'}`}>Ожирение II степени</h3>
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-red-300' : 'text-red-600'}`}>ИМТ 35-39.9</p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Высокий риск для здоровья</p>
          </div>
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-300'}`}>
            <h3 className={`font-semibold mb-1 ${theme === 'dark' ? 'text-red-300' : 'text-red-900'}`}>Ожирение III степени</h3>
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-red-400' : 'text-red-700'}`}>ИМТ более 40</p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Критический риск для здоровья</p>
          </div>
        </div>
        
        <div className={`mt-6 p-4 rounded-lg border ${theme === 'dark' ? 'bg-yellow-900/20 border-yellow-800' : 'bg-yellow-50 border-yellow-200'}`}>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            <strong>Важно:</strong> ИМТ является приблизительным показателем и не учитывает мышечную массу, 
            возраст и другие факторы. Для точной оценки состояния здоровья обратитесь к врачу.
          </p>
        </div>
      </div>
    </div>
  )
}