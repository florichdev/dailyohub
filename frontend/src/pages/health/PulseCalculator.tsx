import { useState } from 'react'
import { ArrowLeft, Activity, Target, AlertTriangle, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface PulseZones {
  resting: { min: number; max: number }
  fat_burn: { min: number; max: number }
  aerobic: { min: number; max: number }
  anaerobic: { min: number; max: number }
  maximum: number
}

interface PulseResult {
  maxHeartRate: number
  restingHeartRate: number
  zones: PulseZones
  currentZone?: string
  recommendations: string[]
}

type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete'
type Gender = 'male' | 'female'

const ACTIVITY_LEVELS = {
  sedentary: { label: 'Малоподвижный', restingHR: { male: 70, female: 75 } },
  light: { label: 'Легкая активность', restingHR: { male: 65, female: 70 } },
  moderate: { label: 'Умеренная активность', restingHR: { male: 60, female: 65 } },
  active: { label: 'Высокая активность', restingHR: { male: 55, female: 60 } },
  athlete: { label: 'Спортсмен', restingHR: { male: 45, female: 50 } }
}

export default function PulseCalculator() {
  const { theme } = useThemeStore()
  const [age, setAge] = useState<string>('30')
  const [gender, setGender] = useState<Gender>('male')
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate')
  const [customRestingHR, setCustomRestingHR] = useState<string>('')
  const [currentPulse, setCurrentPulse] = useState<string>('')
  const [result, setResult] = useState<PulseResult | null>(null)

  const calculatePulse = () => {
    const ageNum = parseInt(age)
    if (!ageNum || ageNum < 1 || ageNum > 120) return

    // Максимальная ЧСС по формуле 220 - возраст
    const maxHeartRate = 220 - ageNum

    // ЧСС покоя
    const restingHeartRate = customRestingHR 
      ? parseInt(customRestingHR)
      : ACTIVITY_LEVELS[activityLevel].restingHR[gender]

    // Расчет зон по методу Карвонена (резерв ЧСС)
    const heartRateReserve = maxHeartRate - restingHeartRate

    const zones: PulseZones = {
      resting: { min: restingHeartRate - 10, max: restingHeartRate + 10 },
      fat_burn: {
        min: Math.round(restingHeartRate + heartRateReserve * 0.5),
        max: Math.round(restingHeartRate + heartRateReserve * 0.6)
      },
      aerobic: {
        min: Math.round(restingHeartRate + heartRateReserve * 0.6),
        max: Math.round(restingHeartRate + heartRateReserve * 0.7)
      },
      anaerobic: {
        min: Math.round(restingHeartRate + heartRateReserve * 0.7),
        max: Math.round(restingHeartRate + heartRateReserve * 0.85)
      },
      maximum: maxHeartRate
    }

    // Определение текущей зоны
    let currentZone: string | undefined
    const pulse = parseInt(currentPulse)
    if (pulse) {
      if (pulse <= zones.resting.max) currentZone = 'Покой'
      else if (pulse <= zones.fat_burn.max) currentZone = 'Жиросжигание'
      else if (pulse <= zones.aerobic.max) currentZone = 'Аэробная'
      else if (pulse <= zones.anaerobic.max) currentZone = 'Анаэробная'
      else if (pulse <= zones.maximum) currentZone = 'Максимальная'
      else currentZone = 'Опасная зона'
    }

    // Рекомендации
    const recommendations: string[] = []
    
    if (restingHeartRate > 100) {
      recommendations.push('Высокий пульс покоя. Рекомендуется консультация врача.')
    } else if (restingHeartRate < 40 && activityLevel !== 'athlete') {
      recommendations.push('Низкий пульс покоя. Возможна брадикардия.')
    }

    if (ageNum > 50) {
      recommendations.push('После 50 лет рекомендуется регулярный контроль ЧСС.')
    }

    recommendations.push('Для жиросжигания тренируйтесь в зоне 50-60% от максимума.')
    recommendations.push('Для улучшения выносливости - в аэробной зоне (60-70%).')
    recommendations.push('Анаэробная зона (70-85%) развивает скоростную выносливость.')

    setResult({
      maxHeartRate,
      restingHeartRate,
      zones,
      currentZone,
      recommendations
    })
  }

  const getZoneColor = (zone: string): string => {
    switch (zone) {
      case 'Покой': return 'bg-blue-500'
      case 'Жиросжигание': return 'bg-green-500'
      case 'Аэробная': return 'bg-yellow-500'
      case 'Анаэробная': return 'bg-orange-500'
      case 'Максимальная': return 'bg-red-500'
      case 'Опасная зона': return 'bg-red-700'
      default: return 'bg-gray-500'
    }
  }

  const getZoneDescription = (zone: string): string => {
    switch (zone) {
      case 'Покой': return 'Восстановление и отдых'
      case 'Жиросжигание': return 'Сжигание жиров, легкая нагрузка'
      case 'Аэробная': return 'Развитие выносливости'
      case 'Анаэробная': return 'Высокоинтенсивная тренировка'
      case 'Максимальная': return 'Предельная нагрузка'
      case 'Опасная зона': return 'Превышение максимума - опасно!'
      default: return ''
    }
  }

  const getPulseStatus = (pulse: number): { status: string; color: string; advice: string } => {
    if (!result) return { status: '', color: '', advice: '' }

    if (pulse <= result.zones.resting.max) {
      return {
        status: 'Нормальный покой',
        color: 'text-blue-600 dark:text-blue-400',
        advice: 'Отличное состояние для отдыха'
      }
    } else if (pulse <= result.zones.fat_burn.max) {
      return {
        status: 'Зона жиросжигания',
        color: 'text-green-600 dark:text-green-400',
        advice: 'Идеально для похудения'
      }
    } else if (pulse <= result.zones.aerobic.max) {
      return {
        status: 'Аэробная зона',
        color: 'text-yellow-600 dark:text-yellow-400',
        advice: 'Развитие выносливости'
      }
    } else if (pulse <= result.zones.anaerobic.max) {
      return {
        status: 'Анаэробная зона',
        color: 'text-orange-600 dark:text-orange-400',
        advice: 'Высокоинтенсивная тренировка'
      }
    } else if (pulse <= result.maxHeartRate) {
      return {
        status: 'Максимальная зона',
        color: 'text-red-600 dark:text-red-400',
        advice: 'Предельная нагрузка - будьте осторожны'
      }
    } else {
      return {
        status: 'Опасная зона',
        color: 'text-red-700 dark:text-red-300',
        advice: 'Превышение максимума - немедленно снизьте нагрузку!'
      }
    }
  }

  const currentPulseStatus = currentPulse ? getPulseStatus(parseInt(currentPulse)) : null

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
            Калькулятор пульса
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Расчет пульсовых зон для эффективных тренировок
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="pulse-calculator"
            toolName="Калькулятор пульса"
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
              
              <div className="space-y-6">
                {/* Возраст и пол */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      placeholder="30"
                      min="1"
                      max="120"
                    />
                  </div>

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
                          onClick={() => setGender(option.value as Gender)}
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
                </div>

                {/* Уровень активности */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Уровень физической активности
                  </label>
                  <div className="space-y-3">
                    {Object.entries(ACTIVITY_LEVELS).map(([key, level]) => (
                      <button
                        key={key}
                        onClick={() => setActivityLevel(key as ActivityLevel)}
                        className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                          activityLevel === key
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                            : theme === 'dark'
                              ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className="font-medium">{level.label}</div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                          Пульс покоя: ~{level.restingHR[gender]} уд/мин
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Пульс покоя (опционально) */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Пульс покоя (опционально, уд/мин)
                  </label>
                  <input
                    type="number"
                    value={customRestingHR}
                    onChange={(e) => setCustomRestingHR(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="Оставьте пустым для автоматического расчета"
                    min="30"
                    max="120"
                  />
                </div>

                {/* Текущий пульс */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Текущий пульс (опционально, уд/мин)
                  </label>
                  <input
                    type="number"
                    value={currentPulse}
                    onChange={(e) => setCurrentPulse(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="Введите для определения зоны"
                    min="30"
                    max="250"
                  />
                </div>

                <button
                  onClick={calculatePulse}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Activity className="w-5 h-5" />
                  <span>Рассчитать зоны пульса</span>
                </button>

                {/* Статус текущего пульса */}
                {currentPulseStatus && (
                  <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className="flex items-center space-x-2 mb-2">
                      <Heart className={`w-5 h-5 ${currentPulseStatus.color}`} />
                      <span className={`font-semibold ${currentPulseStatus.color}`}>
                        {currentPulseStatus.status}
                      </span>
                    </div>
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      {currentPulseStatus.advice}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Результаты */}
          <div className="space-y-6">
            {result && (
              <>
                {/* Основные показатели */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    <Target className="w-5 h-5" />
                    <span>Ваши показатели</span>
                  </h3>
                  <div className="space-y-4">
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Максимальная ЧСС
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {result.maxHeartRate} уд/мин
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Пульс покоя
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {result.restingHeartRate} уд/мин
                      </div>
                    </div>
                  </div>
                </div>

                {/* Тренировочные зоны */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Тренировочные зоны
                  </h3>
                  <div className="space-y-3">
                    {[
                      { name: 'Покой', range: result.zones.resting, percent: '< 50%' },
                      { name: 'Жиросжигание', range: result.zones.fat_burn, percent: '50-60%' },
                      { name: 'Аэробная', range: result.zones.aerobic, percent: '60-70%' },
                      { name: 'Анаэробная', range: result.zones.anaerobic, percent: '70-85%' }
                    ].map((zone) => (
                      <div key={zone.name} className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${getZoneColor(zone.name)}`}></div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                              {zone.name}
                            </span>
                          </div>
                          <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            {zone.percent}
                          </span>
                        </div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                          {zone.range.min}-{zone.range.max} уд/мин
                        </div>
                        <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                          {getZoneDescription(zone.name)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Рекомендации */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    <AlertTriangle className="w-5 h-5" />
                    <span>Рекомендации</span>
                  </h3>
                  <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    {result.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0"></div>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Информация */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Как измерить пульс
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>1. Найдите пульс на запястье или шее</p>
                <p>2. Считайте удары в течение 15 секунд</p>
                <p>3. Умножьте результат на 4</p>
                <p>4. Измеряйте пульс покоя утром после пробуждения</p>
                <p>5. Используйте фитнес-браслет для постоянного мониторинга</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}