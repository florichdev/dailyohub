import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton'
import { useThemeStore } from '@/stores/useThemeStore'

interface AgeResult {
  years: number
  months: number
  days: number
  totalDays: number
  totalWeeks: number
  totalMonths: number
  nextBirthday: {
    days: number
    date: string
  }
}

export default function AgeCalculator() {
  const { theme } = useThemeStore()
  const [birthDate, setBirthDate] = useState('')
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0])
  const [result, setResult] = useState<AgeResult | null>(null)

  const calculateAge = () => {
    if (!birthDate) {
      alert('Пожалуйста, введите дату рождения')
      return
    }

    const birth = new Date(birthDate)
    const target = new Date(targetDate)

    if (birth > target) {
      alert('Дата рождения не может быть позже целевой даты')
      return
    }

    // Вычисляем точный возраст
    let years = target.getFullYear() - birth.getFullYear()
    let months = target.getMonth() - birth.getMonth()
    let days = target.getDate() - birth.getDate()

    if (days < 0) {
      months--
      const lastMonth = new Date(target.getFullYear(), target.getMonth(), 0)
      days += lastMonth.getDate()
    }

    if (months < 0) {
      years--
      months += 12
    }

    // Общее количество дней
    const totalDays = Math.floor((target.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24))
    const totalWeeks = Math.floor(totalDays / 7)
    const totalMonths = years * 12 + months

    // Следующий день рождения
    let nextBirthday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate())
    if (nextBirthday <= target) {
      nextBirthday = new Date(target.getFullYear() + 1, birth.getMonth(), birth.getDate())
    }
    
    const daysToNextBirthday = Math.ceil((nextBirthday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24))

    setResult({
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      nextBirthday: {
        days: daysToNextBirthday,
        date: nextBirthday.toLocaleDateString('ru-RU')
      }
    })
  }

  const getAgeCategory = (years: number): { category: string; description: string; color: string } => {
    if (years < 1) return { category: 'Младенец', description: 'До 1 года', color: 'text-pink-600' }
    if (years < 3) return { category: 'Ранний возраст', description: '1-3 года', color: 'text-purple-600' }
    if (years < 7) return { category: 'Дошкольник', description: '3-7 лет', color: 'text-blue-600' }
    if (years < 12) return { category: 'Младший школьник', description: '7-12 лет', color: 'text-green-600' }
    if (years < 18) return { category: 'Подросток', description: '12-18 лет', color: 'text-yellow-600' }
    if (years < 25) return { category: 'Молодой взрослый', description: '18-25 лет', color: 'text-orange-600' }
    if (years < 65) return { category: 'Взрослый', description: '25-65 лет', color: 'text-gray-600' }
    return { category: 'Пожилой', description: '65+ лет', color: 'text-indigo-600' }
  }

  const formatNumber = (num: number) => {
    return num.toLocaleString('ru-RU')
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
        <div className="text-center flex-1">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Калькулятор возраста
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Точный расчёт возраста в годах, месяцах, днях и других единицах
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="age-calculator"
            toolName="Калькулятор возраста"
            category="health"
          />
        </div>
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Дата рождения
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Рассчитать возраст на дату
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <button
            onClick={calculateAge}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Рассчитать возраст
          </button>

          {result && (
            <div className="space-y-6 mt-8">
              {/* Основной результат */}
              <div className={`text-center p-6 rounded-lg border ${
                theme === 'dark' ? 'bg-primary-900/20 border-primary-800' : 'bg-primary-50 border-primary-200'
              }`}>
                <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-primary-400' : 'text-primary-600'}`}>
                  {result.years} {result.years === 1 ? 'год' : result.years < 5 ? 'года' : 'лет'}
                </div>
                <div className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  {result.months} {result.months === 1 ? 'месяц' : result.months < 5 ? 'месяца' : 'месяцев'} и {result.days} {result.days === 1 ? 'день' : result.days < 5 ? 'дня' : 'дней'}
                </div>
                
                {(() => {
                  const ageInfo = getAgeCategory(result.years)
                  return (
                    <div className={`mt-3 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} ${ageInfo.color}`}>
                      {ageInfo.category}
                    </div>
                  )
                })()}
              </div>

              {/* Детальная статистика */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className={`text-center p-4 rounded-lg border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
                  <div className="text-2xl font-bold text-blue-600">{formatNumber(result.totalDays)}</div>
                  <div className="text-sm text-gray-600">дней</div>
                </div>
                <div className={`text-center p-4 rounded-lg border ${theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'}`}>
                  <div className="text-2xl font-bold text-green-600">{formatNumber(result.totalWeeks)}</div>
                  <div className="text-sm text-gray-600">недель</div>
                </div>
                <div className={`text-center p-4 rounded-lg border ${theme === 'dark' ? 'bg-purple-900/20 border-purple-800' : 'bg-purple-50 border-purple-200'}`}>
                  <div className="text-2xl font-bold text-purple-600">{formatNumber(result.totalMonths)}</div>
                  <div className="text-sm text-gray-600">месяцев</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="text-2xl font-bold text-orange-600">{formatNumber(Math.floor(result.totalDays / 365.25))}</div>
                  <div className="text-sm text-gray-600">лет</div>
                </div>
              </div>

              {/* Следующий день рождения */}
              <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-yellow-900/20 border-yellow-800' : 'bg-yellow-50 border-yellow-200'}`}>
                <h3 className="font-semibold text-yellow-800 mb-2">🎂 Следующий день рождения</h3>
                <div className="text-yellow-700">
                  <div>Через {result.nextBirthday.days} {result.nextBirthday.days === 1 ? 'день' : result.nextBirthday.days < 5 ? 'дня' : 'дней'}</div>
                  <div className="text-sm">{result.nextBirthday.date}</div>
                </div>
              </div>

              {/* Интересные факты */}
              <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <h3 className="font-semibold text-gray-800 mb-3">📊 Интересные факты</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                  <div>• Вы прожили примерно {formatNumber(Math.floor(result.totalDays * 24))} часов</div>
                  <div>• Это около {formatNumber(Math.floor(result.totalDays * 24 * 60))} минут</div>
                  <div>• Ваше сердце билось примерно {formatNumber(Math.floor(result.totalDays * 24 * 60 * 70))} раз</div>
                  <div>• Вы сделали около {formatNumber(Math.floor(result.totalDays * 20000))} вдохов</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Возрастные категории</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'Младенец', range: '0-1 год', light: 'bg-pink-50 border-pink-200 text-pink-800', dark: 'bg-pink-900/30 border-pink-700 text-pink-200' },
            { name: 'Ранний возраст', range: '1-3 года', light: 'bg-purple-50 border-purple-200 text-purple-800', dark: 'bg-purple-900/30 border-purple-700 text-purple-200' },
            { name: 'Дошкольник', range: '3-7 лет', light: 'bg-blue-50 border-blue-200 text-blue-800', dark: 'bg-blue-900/30 border-blue-700 text-blue-200' },
            { name: 'Школьник', range: '7-18 лет', light: 'bg-green-50 border-green-200 text-green-800', dark: 'bg-green-900/30 border-green-700 text-green-200' },
            { name: 'Молодость', range: '18-25 лет', light: 'bg-yellow-50 border-yellow-200 text-yellow-800', dark: 'bg-yellow-900/30 border-yellow-700 text-yellow-200' },
            { name: 'Взрослый', range: '25-65 лет', light: 'bg-orange-50 border-orange-200 text-orange-800', dark: 'bg-orange-900/30 border-orange-700 text-orange-200' },
            { name: 'Пожилой', range: '65+ лет', light: 'bg-indigo-50 border-indigo-200 text-indigo-800', dark: 'bg-indigo-900/30 border-indigo-700 text-indigo-200' },
          ].map((category, index) => (
            <div key={index} className={`p-3 rounded-lg border ${theme === 'dark' ? category.dark : category.light}`}>
              <h3 className="font-semibold mb-1">{category.name}</h3>
              <p className="text-sm opacity-75">{category.range}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}