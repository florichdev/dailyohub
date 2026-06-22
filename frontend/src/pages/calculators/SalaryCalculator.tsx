import { useState } from 'react'
import { ArrowLeft, Banknote, Calculator, PieChart, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface SalaryResult {
  grossSalary: number
  netSalary: number
  taxes: {
    incomeTax: number
    socialTax: number
    pensionTax: number
    medicalTax: number
    unemploymentTax: number
    total: number
  }
  yearlyGross: number
  yearlyNet: number
  hourlyGross: number
  hourlyNet: number
}

type SalaryType = 'gross' | 'net'
type TaxRegion = 'russia' | 'kazakhstan' | 'belarus'

const TAX_RATES = {
  russia: {
    incomeTax: 13, // НДФЛ
    socialTax: 0, // Соцвзносы платит работодатель
    pensionTax: 0,
    medicalTax: 0,
    unemploymentTax: 0
  },
  kazakhstan: {
    incomeTax: 10, // ИПН
    socialTax: 9.5, // Соцвзносы
    pensionTax: 10, // Пенсионные взносы
    medicalTax: 2, // ОСМС
    unemploymentTax: 0.5 // Соцотчисления
  },
  belarus: {
    incomeTax: 13, // Подоходный налог
    socialTax: 1, // Соцвзнос
    pensionTax: 0,
    medicalTax: 0,
    unemploymentTax: 0
  }
}

const REGION_NAMES = {
  russia: 'Россия',
  kazakhstan: 'Казахстан',
  belarus: 'Беларусь'
}

const REGION_CURRENCIES = {
  russia: '₽',
  kazakhstan: '₸',
  belarus: 'Br'
}

export default function SalaryCalculator() {
  const { theme } = useThemeStore()
  const [salary, setSalary] = useState<string>('100000')
  const [salaryType, setSalaryType] = useState<SalaryType>('gross')
  const [region, setRegion] = useState<TaxRegion>('russia')
  const [workingHours, setWorkingHours] = useState<string>('40')
  const [result, setResult] = useState<SalaryResult | null>(null)

  const calculateSalary = () => {
    const salaryAmount = parseFloat(salary)
    const hoursPerWeek = parseFloat(workingHours)

    if (!salaryAmount || !hoursPerWeek) return

    const rates = TAX_RATES[region]
    let grossSalary: number
    let netSalary: number
    let taxes: SalaryResult['taxes']

    if (salaryType === 'gross') {
      grossSalary = salaryAmount
      
      // Расчет налогов
      const incomeTax = (grossSalary * rates.incomeTax) / 100
      const socialTax = (grossSalary * rates.socialTax) / 100
      const pensionTax = (grossSalary * rates.pensionTax) / 100
      const medicalTax = (grossSalary * rates.medicalTax) / 100
      const unemploymentTax = (grossSalary * rates.unemploymentTax) / 100
      
      const totalTaxes = incomeTax + socialTax + pensionTax + medicalTax + unemploymentTax
      netSalary = grossSalary - totalTaxes

      taxes = {
        incomeTax,
        socialTax,
        pensionTax,
        medicalTax,
        unemploymentTax,
        total: totalTaxes
      }
    } else {
      // Расчет от чистой зарплаты
      netSalary = salaryAmount
      const totalTaxRate = rates.incomeTax + rates.socialTax + rates.pensionTax + rates.medicalTax + rates.unemploymentTax
      grossSalary = netSalary / (1 - totalTaxRate / 100)

      const incomeTax = (grossSalary * rates.incomeTax) / 100
      const socialTax = (grossSalary * rates.socialTax) / 100
      const pensionTax = (grossSalary * rates.pensionTax) / 100
      const medicalTax = (grossSalary * rates.medicalTax) / 100
      const unemploymentTax = (grossSalary * rates.unemploymentTax) / 100
      
      taxes = {
        incomeTax,
        socialTax,
        pensionTax,
        medicalTax,
        unemploymentTax,
        total: grossSalary - netSalary
      }
    }

    // Годовые и почасовые расчеты
    const yearlyGross = grossSalary * 12
    const yearlyNet = netSalary * 12
    const hoursPerMonth = (hoursPerWeek * 52) / 12 // Среднее количество часов в месяц
    const hourlyGross = grossSalary / hoursPerMonth
    const hourlyNet = netSalary / hoursPerMonth

    setResult({
      grossSalary,
      netSalary,
      taxes,
      yearlyGross,
      yearlyNet,
      hourlyGross,
      hourlyNet
    })
  }

  const formatCurrency = (amount: number): string => {
    const currency = REGION_CURRENCIES[region]
    return new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(Math.round(amount)) + ' ' + currency
  }

  const getTaxName = (taxType: string): string => {
    const names = {
      russia: {
        incomeTax: 'НДФЛ (13%)',
        socialTax: 'Соцвзносы',
        pensionTax: 'Пенсионные',
        medicalTax: 'Медицинские',
        unemploymentTax: 'Безработица'
      },
      kazakhstan: {
        incomeTax: 'ИПН (10%)',
        socialTax: 'Соцвзносы (9.5%)',
        pensionTax: 'Пенсионные (10%)',
        medicalTax: 'ОСМС (2%)',
        unemploymentTax: 'Соцотчисления (0.5%)'
      },
      belarus: {
        incomeTax: 'Подоходный (13%)',
        socialTax: 'Соцвзнос (1%)',
        pensionTax: 'Пенсионные',
        medicalTax: 'Медицинские',
        unemploymentTax: 'Безработица'
      }
    }
    return names[region][taxType as keyof typeof names[typeof region]] || ''
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/calculators" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к калькуляторам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex-1 text-center">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Зарплатный калькулятор
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Расчет зарплаты с налогами и взносами
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="salary-calculator"
            toolName="Зарплатный калькулятор"
            category="calculators"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Форма расчета */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Параметры расчета
              </h2>
              
              <div className="space-y-6">
                {/* Регион */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Страна/регион
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {Object.entries(REGION_NAMES).map(([key, name]) => (
                      <button
                        key={key}
                        onClick={() => setRegion(key as TaxRegion)}
                        className={`p-4 rounded-lg border-2 transition-colors text-center ${
                          region === key
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                            : theme === 'dark'
                              ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className="font-medium">{name}</div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                          {REGION_CURRENCIES[key as TaxRegion]}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Тип зарплаты */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Тип зарплаты
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button
                      onClick={() => setSalaryType('gross')}
                      className={`p-4 rounded-lg border-2 transition-colors text-left ${
                        salaryType === 'gross'
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : theme === 'dark'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium">Брутто (до налогов)</div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        Зарплата до вычета налогов
                      </div>
                    </button>
                    <button
                      onClick={() => setSalaryType('net')}
                      className={`p-4 rounded-lg border-2 transition-colors text-left ${
                        salaryType === 'net'
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : theme === 'dark'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium">Нетто (на руки)</div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        Зарплата после вычета налогов
                      </div>
                    </button>
                  </div>
                </div>

                {/* Размер зарплаты */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Размер зарплаты ({REGION_CURRENCIES[region]} в месяц)
                  </label>
                  <input
                    type="number"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="100000"
                    min="0"
                    step="1000"
                  />
                </div>

                {/* Рабочие часы */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Рабочих часов в неделю
                  </label>
                  <input
                    type="number"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="40"
                    min="1"
                    max="80"
                  />
                </div>

                <button
                  onClick={calculateSalary}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Calculator className="w-5 h-5" />
                  <span>Рассчитать зарплату</span>
                </button>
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
                    <PieChart className="w-5 h-5" />
                    <span>Результаты расчета</span>
                  </h3>
                  <div className="space-y-4">
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                        Зарплата брутто
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-300' : 'text-green-700'}`}>
                        {formatCurrency(result.grossSalary)}
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        Зарплата нетто (на руки)
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                        {formatCurrency(result.netSalary)}
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                        Всего налогов и взносов
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                        {formatCurrency(result.taxes.total)}
                      </div>
                      <div className={`text-xs ${theme === 'dark' ? 'text-red-500' : 'text-red-500'}`}>
                        {((result.taxes.total / result.grossSalary) * 100).toFixed(1)}% от брутто
                      </div>
                    </div>
                  </div>
                </div>

                {/* Детализация налогов */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Детализация налогов
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(result.taxes).map(([taxType, amount]) => {
                      if (taxType === 'total' || amount === 0) return null
                      return (
                        <div key={taxType} className="flex justify-between items-center">
                          <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                            {getTaxName(taxType)}
                          </span>
                          <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                            {formatCurrency(amount)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Дополнительные расчеты */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    <TrendingUp className="w-5 h-5" />
                    <span>Дополнительные расчеты</span>
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Годовая зарплата (брутто)
                      </span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatCurrency(result.yearlyGross)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Годовая зарплата (нетто)
                      </span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatCurrency(result.yearlyNet)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Почасовая ставка (брутто)
                      </span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatCurrency(result.hourlyGross)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Почасовая ставка (нетто)
                      </span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatCurrency(result.hourlyNet)}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Информация о налогах */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Налоги в {REGION_NAMES[region]}
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {region === 'russia' && (
                  <>
                    <p>• НДФЛ: 13% (резиденты) или 30% (нерезиденты)</p>
                    <p>• Соцвзносы платит работодатель (30%)</p>
                    <p>• Налоговые вычеты могут снизить НДФЛ</p>
                  </>
                )}
                {region === 'kazakhstan' && (
                  <>
                    <p>• ИПН: 10% с доходов свыше 25 МРП в месяц</p>
                    <p>• Соцвзносы: 9.5% (работник) + 9.5% (работодатель)</p>
                    <p>• Пенсионные взносы: 10% (обязательные)</p>
                    <p>• ОСМС: 2% (медицинское страхование)</p>
                  </>
                )}
                {region === 'belarus' && (
                  <>
                    <p>• Подоходный налог: 13%</p>
                    <p>• Соцвзнос: 1% (работник)</p>
                    <p>• Соцвзносы работодателя: 34%</p>
                  </>
                )}
              </div>
            </div>

            {/* Советы */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Полезные советы
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>• Учитывайте возможные налоговые вычеты</p>
                <p>• Рассматривайте дополнительные льготы от работодателя</p>
                <p>• Планируйте бюджет исходя из чистой зарплаты</p>
                <p>• Изучите возможности оптимизации налогов</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}