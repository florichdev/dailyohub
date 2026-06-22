import React, { useState, useEffect } from 'react'
import { ArrowLeft, Droplets, Activity, Thermometer, Heart, Plus, Minus, Target, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface WaterIntake {
  time: string
  amount: number
  date: string
}

interface UserData {
  weight: number
  age: number
  gender: 'male' | 'female'
  activityLevel: 'low' | 'moderate' | 'high' | 'very-high'
  climate: 'cold' | 'temperate' | 'hot'
  healthConditions: string[]
  pregnancyStatus: 'none' | 'pregnant' | 'breastfeeding'
}

const activityLevels = {
  low: { name: 'Низкая', multiplier: 1.0, description: 'Сидячий образ жизни' },
  moderate: { name: 'Умеренная', multiplier: 1.2, description: 'Легкие упражнения 1-3 раза в неделю' },
  high: { name: 'Высокая', multiplier: 1.4, description: 'Интенсивные тренировки 3-5 раз в неделю' },
  'very-high': { name: 'Очень высокая', multiplier: 1.6, description: 'Ежедневные интенсивные тренировки' }
}

const climateFactors = {
  cold: { name: 'Холодный', multiplier: 0.9 },
  temperate: { name: 'Умеренный', multiplier: 1.0 },
  hot: { name: 'Жаркий', multiplier: 1.3 }
}

const healthConditions = [
  'Диабет',
  'Заболевания почек', 
  'Сердечно-сосудистые заболевания',
  'Лихорадка',
  'Диарея/рвота',
  'Прием мочегонных препаратов'
]

export default function WaterCalculator() {
  const { theme } = useThemeStore()
  const [userData, setUserData] = useState<UserData>({
    weight: 70,
    age: 30,
    gender: 'male',
    activityLevel: 'moderate',
    climate: 'temperate',
    healthConditions: [],
    pregnancyStatus: 'none'
  })
  
  const [dailyNorm, setDailyNorm] = useState(0)
  const [todayIntake, setTodayIntake] = useState<WaterIntake[]>([])
  const [quickAmount, setQuickAmount] = useState(250)
  const [customAmount, setCustomAmount] = useState('')
  const [weeklyStats, setWeeklyStats] = useState<{ date: string; amount: number }[]>([])

  // Загрузка данных из localStorage
  useEffect(() => {
    const savedUserData = localStorage.getItem('water-user-data')
    if (savedUserData) {
      setUserData(JSON.parse(savedUserData))
    }

    const savedIntake = localStorage.getItem('water-intake')
    if (savedIntake) {
      const intake = JSON.parse(savedIntake)
      const today = new Date().toDateString()
      setTodayIntake(intake.filter((item: WaterIntake) => item.date === today))
    }

    loadWeeklyStats()
  }, [])

  // Сохранение пользовательских данных
  useEffect(() => {
    localStorage.setItem('water-user-data', JSON.stringify(userData))
    calculateDailyNorm()
  }, [userData])

  const calculateDailyNorm = () => {
    let baseAmount = userData.weight * 35 // базовая формула: 35 мл на кг веса
    
    // Корректировка по полу
    if (userData.gender === 'female') {
      baseAmount *= 0.95
    }
    
    // Корректировка по возрасту
    if (userData.age > 65) {
      baseAmount *= 0.9
    } else if (userData.age < 18) {
      baseAmount *= 1.1
    }
    
    // Корректировка по активности
    baseAmount *= activityLevels[userData.activityLevel].multiplier
    
    // Корректировка по климату
    baseAmount *= climateFactors[userData.climate].multiplier
    
    // Корректировка при беременности/кормлении
    if (userData.pregnancyStatus === 'pregnant') {
      baseAmount += 300
    } else if (userData.pregnancyStatus === 'breastfeeding') {
      baseAmount += 700
    }
    
    // Корректировка при заболеваниях
    if (userData.healthConditions.includes('Лихорадка')) {
      baseAmount *= 1.13
    }
    if (userData.healthConditions.includes('Диарея/рвота')) {
      baseAmount *= 1.2
    }
    if (userData.healthConditions.includes('Заболевания почек')) {
      baseAmount *= 0.8 // требует консультации врача
    }
    
    setDailyNorm(Math.round(baseAmount))
  }

  const addWaterIntake = (amount: number) => {
    const now = new Date()
    const intake: WaterIntake = {
      time: now.toTimeString().slice(0, 5),
      amount,
      date: now.toDateString()
    }
    
    const newIntake = [...todayIntake, intake]
    setTodayIntake(newIntake)
    
    // Сохранение в localStorage
    const allIntake = JSON.parse(localStorage.getItem('water-intake') || '[]')
    allIntake.push(intake)
    localStorage.setItem('water-intake', JSON.stringify(allIntake))
    
    loadWeeklyStats()
  }

  const removeLastIntake = () => {
    if (todayIntake.length > 0) {
      const newIntake = todayIntake.slice(0, -1)
      setTodayIntake(newIntake)
      
      // Обновление localStorage
      const allIntake = JSON.parse(localStorage.getItem('water-intake') || '[]')
      const today = new Date().toDateString()
      const filteredIntake = allIntake.filter((item: WaterIntake) => 
        !(item.date === today && item.time === todayIntake[todayIntake.length - 1].time)
      )
      localStorage.setItem('water-intake', JSON.stringify(filteredIntake))
      
      loadWeeklyStats()
    }
  }

  const loadWeeklyStats = () => {
    const allIntake = JSON.parse(localStorage.getItem('water-intake') || '[]')
    const last7Days = []
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateString = date.toDateString()
      
      const dayIntake = allIntake
        .filter((item: WaterIntake) => item.date === dateString)
        .reduce((sum: number, item: WaterIntake) => sum + item.amount, 0)
      
      last7Days.push({
        date: date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
        amount: dayIntake
      })
    }
    
    setWeeklyStats(last7Days)
  }

  const getTotalIntake = () => {
    return todayIntake.reduce((sum, intake) => sum + intake.amount, 0)
  }

  const getProgressPercentage = () => {
    return Math.min((getTotalIntake() / dailyNorm) * 100, 100)
  }

  const getHydrationStatus = () => {
    const percentage = getProgressPercentage()
    if (percentage < 50) return { status: 'Обезвоживание', color: 'text-red-500', bg: 'bg-red-100' }
    if (percentage < 80) return { status: 'Недостаточно', color: 'text-orange-500', bg: 'bg-orange-100' }
    if (percentage < 100) return { status: 'Хорошо', color: 'text-blue-500', bg: 'bg-blue-100' }
    return { status: 'Отлично', color: 'text-green-500', bg: 'bg-green-100' }
  }

  const getHealthTips = () => {
    const tips = [
      'Пейте воду сразу после пробуждения',
      'Носите с собой бутылку воды',
      'Пейте воду перед каждым приемом пищи',
      'Установите напоминания о питье воды',
      'Ешьте больше фруктов и овощей с высоким содержанием воды',
      'Пейте воду до, во время и после тренировок',
      'Ограничьте потребление кофеина и алкоголя',
      'Следите за цветом мочи - она должна быть светло-желтой'
    ]
    
    return tips.slice(0, 4)
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-white to-cyan-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/health" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-blue-400 hover:bg-gray-800'
              : 'text-blue-600 hover:bg-blue-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к здоровью
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Калькулятор нормы воды
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Рассчитайте персональную норму воды и отслеживайте потребление
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="water-calculator"
              toolName="Калькулятор воды"
              category="health"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Персональные данные */}
          <div className={`p-6 rounded-2xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <Heart className="w-6 h-6" />
              Персональные данные
            </h2>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Вес (кг)
                  </label>
                  <input
                    type="number"
                    value={userData.weight}
                    onChange={(e) => setUserData(prev => ({ ...prev, weight: Number(e.target.value) }))}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Возраст
                  </label>
                  <input
                    type="number"
                    value={userData.age}
                    onChange={(e) => setUserData(prev => ({ ...prev, age: Number(e.target.value) }))}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Пол
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'male', label: 'Мужской' },
                    { value: 'female', label: 'Женский' }
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => setUserData(prev => ({ ...prev, gender: option.value as 'male' | 'female' }))}
                      className={`px-3 py-2 rounded-lg border transition-colors ${
                        userData.gender === option.value
                          ? 'bg-blue-600 text-white border-blue-600'
                          : theme === 'dark'
                            ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Уровень активности
                </label>
                <select
                  value={userData.activityLevel}
                  onChange={(e) => setUserData(prev => ({ ...prev, activityLevel: e.target.value as any }))}
                  className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                >
                  {Object.entries(activityLevels).map(([key, level]) => (
                    <option key={key} value={key}>
                      {level.name} - {level.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Климат
                </label>
                <select
                  value={userData.climate}
                  onChange={(e) => setUserData(prev => ({ ...prev, climate: e.target.value as any }))}
                  className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                >
                  {Object.entries(climateFactors).map(([key, climate]) => (
                    <option key={key} value={key}>
                      {climate.name}
                    </option>
                  ))}
                </select>
              </div>

              {userData.gender === 'female' && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Статус
                  </label>
                  <select
                    value={userData.pregnancyStatus}
                    onChange={(e) => setUserData(prev => ({ ...prev, pregnancyStatus: e.target.value as any }))}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  >
                    <option value="none">Обычное состояние</option>
                    <option value="pregnant">Беременность</option>
                    <option value="breastfeeding">Кормление грудью</option>
                  </select>
                </div>
              )}

              <div className={`p-4 rounded-lg ${
                theme === 'dark' ? 'bg-blue-900/30 border border-blue-700' : 'bg-blue-50 border border-blue-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <Target className={`w-5 h-5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                  <span className={`font-semibold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                    Ваша норма воды:
                  </span>
                </div>
                <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  {dailyNorm} мл/день
                </p>
                <p className={`text-sm ${theme === 'dark' ? 'text-blue-300' : 'text-blue-600'}`}>
                  ≈ {Math.round(dailyNorm / 250)} стаканов
                </p>
              </div>
            </div>
          </div>

          {/* Трекер потребления */}
          <div className={`p-6 rounded-2xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <Activity className="w-6 h-6" />
              Трекер потребления
            </h2>

            {/* Прогресс */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Прогресс за сегодня
                </span>
                <span className={`text-sm font-bold ${getHydrationStatus().color}`}>
                  {getHydrationStatus().status}
                </span>
              </div>
              
              <div className={`w-full bg-gray-200 rounded-full h-4 mb-2 ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
              }`}>
                <div 
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${getProgressPercentage()}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                  {getTotalIntake()} мл
                </span>
                <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                  {dailyNorm} мл
                </span>
              </div>
            </div>

            {/* Быстрое добавление */}
            <div className="mb-6">
              <h3 className={`text-lg font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Быстрое добавление
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[250, 500, 750, 1000].map(amount => (
                  <button
                    key={amount}
                    onClick={() => addWaterIntake(amount)}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {amount} мл
                  </button>
                ))}
              </div>
              
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Свое количество"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className={`flex-1 px-3 py-2 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                <button
                  onClick={() => {
                    if (customAmount) {
                      addWaterIntake(Number(customAmount))
                      setCustomAmount('')
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* История за день */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  История за сегодня
                </h3>
                {todayIntake.length > 0 && (
                  <button
                    onClick={removeLastIntake}
                    className={`p-1 rounded transition-colors ${
                      theme === 'dark' ? 'text-red-400 hover:bg-red-900/30' : 'text-red-600 hover:bg-red-50'
                    }`}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {todayIntake.length === 0 ? (
                  <p className={`text-center py-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Пока нет записей
                  </p>
                ) : (
                  todayIntake.map((intake, index) => (
                    <div key={index} className={`flex justify-between items-center p-2 rounded ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {intake.time}
                      </span>
                      <span className={`text-sm font-medium ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {intake.amount} мл
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Статистика и советы */}
          <div className="space-y-6">
            {/* Недельная статистика */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <TrendingUp className="w-6 h-6" />
                Статистика за неделю
              </h2>

              <div className="space-y-3">
                {weeklyStats.map((day, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {day.date}
                    </span>
                    <div className="flex items-center gap-2 flex-1 mx-3">
                      <div className={`flex-1 h-2 rounded-full ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                      }`}>
                        <div 
                          className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
                          style={{ width: `${Math.min((day.amount / dailyNorm) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {day.amount} мл
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Советы по здоровью */}
            <div className={`p-6 rounded-2xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Thermometer className="w-6 h-6" />
                Советы по гидратации
              </h2>

              <div className="space-y-3">
                {getHealthTips().map((tip, index) => (
                  <div key={index} className={`p-3 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'
                  }`}>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {tip}
                    </p>
                  </div>
                ))}
              </div>

              <div className={`mt-4 p-3 rounded-lg ${
                theme === 'dark' ? 'bg-yellow-900/30 border border-yellow-700' : 'bg-yellow-50 border border-yellow-200'
              }`}>
                <p className={`text-xs ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-700'}`}>
                  Внимание: При заболеваниях почек, сердца или приеме лекарств обязательно проконсультируйтесь с врачом о норме потребления воды.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}