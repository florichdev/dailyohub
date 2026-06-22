import { useState } from 'react'
import { ArrowLeft, Target, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface CalorieResult {
  bmr: number
  tdee: number
  weightLoss: {
    mild: number
    moderate: number
    aggressive: number
  }
  weightGain: {
    mild: number
    moderate: number
  }
  macros: {
    protein: { grams: number, calories: number }
    fats: { grams: number, calories: number }
    carbs: { grams: number, calories: number }
  }
}

type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active'
type Goal = 'maintain' | 'lose' | 'gain'

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  'very-active': 1.9
}

const ACTIVITY_LABELS = {
  sedentary: 'Малоподвижный (офисная работа)',
  light: 'Легкая активность (1-3 тренировки в неделю)',
  moderate: 'Умеренная активность (3-5 тренировок в неделю)',
  active: 'Высокая активность (6-7 тренировок в неделю)',
  'very-active': 'Очень высокая активность (2 тренировки в день)'
}

export default function CaloriesCalculator() {
  const { theme } = useThemeStore()
  const [age, setAge] = useState<string>('25')
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const [weight, setWeight] = useState<string>('70')
  const [height, setHeight] = useState<string>('175')
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate')
  const [goal, setGoal] = useState<Goal>('maintain')
  const [result, setResult] = useState<CalorieResult | null>(null)

  const calculateCalories = () => {
    const ageNum = parseInt(age)
    const weightNum = parseFloat(weight)
    const heightNum = parseFloat(height)

    if (!ageNum || !weightNum || !heightNum) return

    // Формула Миффлина-Сан Жеора для BMR
    let bmr: number
    if (gender === 'male') {
      bmr = 10 * weightNum + 6.25 * heightNum - 5 * ageNum + 5
    } else {
      bmr = 10 * weightNum + 6.25 * heightNum - 5 * ageNum - 161
    }

    // TDEE (Total Daily Energy Expenditure)
    const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel]

    // Цели по калориям
    const weightLoss = {
      mild: tdee - 250,      // -0.25 кг в неделю
      moderate: tdee - 500,  // -0.5 кг в неделю
      aggressive: tdee - 750 // -0.75 кг в неделю
    }

    const weightGain = {
      mild: tdee + 250,      // +0.25 кг в неделю
      moderate: tdee + 500   // +0.5 кг в неделю
    }

    // Макронутриенты (для поддержания веса)
    const targetCalories = tdee
    const proteinCalories = targetCalories * 0.25 // 25% белки
    const fatsCalories = targetCalories * 0.25     // 25% жиры
    const carbsCalories = targetCalories * 0.5     // 50% углеводы

    const macros = {
      protein: {
        grams: Math.round(proteinCalories / 4),
        calories: Math.round(proteinCalories)
      },
      fats: {
        grams: Math.round(fatsCalories / 9),
        calories: Math.round(fatsCalories)
      },
      carbs: {
        grams: Math.round(carbsCalories / 4),
        calories: Math.round(carbsCalories)
      }
    }

    setResult({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      weightLoss,
      weightGain,
      macros
    })
  }

  const getRecommendedCalories = (): number => {
    if (!result) return 0
    
    switch (goal) {
      case 'lose':
        return Math.round(result.weightLoss.moderate)
      case 'gain':
        return Math.round(result.weightGain.mild)
      default:
        return result.tdee
    }
  }

  const goalOptions = [
    { value: 'lose', label: 'Похудение', icon: TrendingUp, color: 'text-red-600' },
    { value: 'maintain', label: 'Поддержание веса', icon: Target, color: 'text-blue-600' },
    { value: 'gain', label: 'Набор массы', icon: TrendingUp, color: 'text-green-600' }
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/health" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к здоровью</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Калькулятор калорий
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Расчет суточной нормы калорий и БЖУ
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="calories-calculator"
            toolName="Калькулятор калорий"
            category="health"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Форма расчета */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Параметры для расчета
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Пол */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Пол
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'male', label: 'Мужской' },
                      { value: 'female', label: 'Женский' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setGender(option.value as 'male' | 'female')}
                        className={`p-3 rounded-lg border-2 transition-colors ${
                          gender === option.value
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                            : theme === 'dark'
                              ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Возраст */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Возраст (лет)
                  </label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="25"
                    min="10"
                    max="100"
                  />
                </div>

                {/* Вес */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Вес (кг)
                  </label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="70"
                    min="30"
                    max="300"
                    step="0.1"
                  />
                </div>

                {/* Рост */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Рост (см)
                  </label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="175"
                    min="100"
                    max="250"
                  />
                </div>
              </div>

              {/* Уровень активности */}
              <div className="mt-6">
                <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Уровень физической активности
                </label>
                <div className="space-y-3">
                  {Object.entries(ACTIVITY_LABELS).map(([value, label]) => (
                    <button
                      key={value}
                      onClick={() => setActivityLevel(value as ActivityLevel)}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                        activityLevel === value
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : theme === 'dark'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium">{label}</div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        Коэффициент: {ACTIVITY_MULTIPLIERS[value as ActivityLevel]}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Цель */}
              <div className="mt-6">
                <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Ваша цель
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {goalOptions.map((option) => {
                    const IconComponent = option.icon
                    return (
                      <button
                        key={option.value}
                        onClick={() => setGoal(option.value as Goal)}
                        className={`p-4 rounded-lg border-2 transition-colors ${
                          goal === option.value
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                            : theme === 'dark'
                              ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <IconComponent className={`w-5 h-5 ${option.color}`} />
                          <span className="font-medium">{option.label}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                onClick={calculateCalories}
                className="w-full mt-8 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors"
              >
                Рассчитать калории
              </button>
            </div>
          </div>

          {/* Результаты */}
          <div className="space-y-6">
            {result && (
              <>
                {/* Основные показатели */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Ваши показатели
                  </h3>
                  <div className="space-y-4">
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Базовый метаболизм (BMR)
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {result.bmr} ккал/день
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Суточная норма (TDEE)
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {result.tdee} ккал/день
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-primary-900/20 border border-primary-800' : 'bg-primary-50 border border-primary-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-primary-400' : 'text-primary-600'}`}>
                        Рекомендуемые калории
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-primary-300' : 'text-primary-700'}`}>
                        {getRecommendedCalories()} ккал/день
                      </div>
                    </div>
                  </div>
                </div>

                {/* БЖУ */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Макронутриенты (БЖУ)
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Белки</span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {result.macros.protein.grams}г ({result.macros.protein.calories} ккал)
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Жиры</span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {result.macros.fats.grams}г ({result.macros.fats.calories} ккал)
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Углеводы</span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {result.macros.carbs.grams}г ({result.macros.carbs.calories} ккал)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Цели по весу */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Цели по весу
                  </h3>
                  <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    <div>
                      <div className="font-medium text-red-600 dark:text-red-400">Похудение:</div>
                      <div>• Медленное: {Math.round(result.weightLoss.mild)} ккал/день</div>
                      <div>• Умеренное: {Math.round(result.weightLoss.moderate)} ккал/день</div>
                      <div>• Быстрое: {Math.round(result.weightLoss.aggressive)} ккал/день</div>
                    </div>
                    <div>
                      <div className="font-medium text-green-600 dark:text-green-400">Набор массы:</div>
                      <div>• Медленный: {Math.round(result.weightGain.mild)} ккал/день</div>
                      <div>• Умеренный: {Math.round(result.weightGain.moderate)} ккал/день</div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Информация */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Информация
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>
                  • BMR - количество калорий, необходимых для поддержания жизнедеятельности в покое
                </p>
                <p>
                  • TDEE - общий расход энергии с учетом физической активности
                </p>
                <p>
                  • Для похудения создайте дефицит калорий 250-750 ккал/день
                </p>
                <p>
                  • Для набора массы создайте профицит 250-500 ккал/день
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}