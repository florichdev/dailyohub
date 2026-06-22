import { useState, useEffect } from 'react'
import { useSaveHistory } from '@/hooks/useSaveHistory'
import { ArrowLeft, CreditCard, TrendingDown, Calculator, PieChart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface PaymentScheduleItem {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}

interface CreditResult {
  monthlyPayment: number
  totalAmount: number
  totalInterest: number
  overpayment: number
  schedule: PaymentScheduleItem[]
}

type PaymentType = 'annuity' | 'differentiated'

export default function CreditCalculator() {
  const { theme } = useThemeStore()
  const [amount, setAmount] = useState<string>('1000000')
  const [rate, setRate] = useState<string>('12')
  const [term, setTerm] = useState<string>('12')
  const [paymentType, setPaymentType] = useState<PaymentType>('annuity')
  const [result, setResult] = useState<CreditResult | null>(null)
  const [showSchedule, setShowSchedule] = useState(false)
  const { save } = useSaveHistory('credit-calculator', 'Кредитный калькулятор')

  useEffect(() => {
    if (!result) return
    save(
      { amount, rate, term, paymentType },
      {
        monthlyPayment: result.monthlyPayment,
        totalAmount: result.totalAmount,
        totalInterest: result.totalInterest,
        overpayment: result.overpayment,
      }
    )
  }, [result, amount, rate, term, paymentType, save])

  const calculateCredit = () => {
    const loanAmount = parseFloat(amount)
    const annualRate = parseFloat(rate)
    const months = parseInt(term)

    if (!loanAmount || !annualRate || !months) return

    const monthlyRate = annualRate / 100 / 12
    let schedule: PaymentScheduleItem[] = []
    let totalAmount = 0
    let balance = loanAmount

    if (paymentType === 'annuity') {
      // Аннуитетные платежи
      const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                            (Math.pow(1 + monthlyRate, months) - 1)

      for (let month = 1; month <= months; month++) {
        const interestPayment = balance * monthlyRate
        const principalPayment = monthlyPayment - interestPayment
        balance -= principalPayment

        schedule.push({
          month,
          payment: monthlyPayment,
          principal: principalPayment,
          interest: interestPayment,
          balance: Math.max(0, balance)
        })

        totalAmount += monthlyPayment
      }
    } else {
      // Дифференцированные платежи
      const principalPayment = loanAmount / months

      for (let month = 1; month <= months; month++) {
        const interestPayment = balance * monthlyRate
        const monthlyPayment = principalPayment + interestPayment
        balance -= principalPayment

        schedule.push({
          month,
          payment: monthlyPayment,
          principal: principalPayment,
          interest: interestPayment,
          balance: Math.max(0, balance)
        })

        totalAmount += monthlyPayment
      }
    }

    const totalInterest = totalAmount - loanAmount
    const overpayment = (totalInterest / loanAmount) * 100

    setResult({
      monthlyPayment: paymentType === 'annuity' ? schedule[0].payment : schedule[0].payment,
      totalAmount,
      totalInterest,
      overpayment,
      schedule
    })
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('ru-RU').format(Math.round(value))
  }

  const getPaymentTypeLabel = (type: PaymentType): string => {
    return type === 'annuity' ? 'Аннуитетные' : 'Дифференцированные'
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
            Кредитный калькулятор
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Расчет кредита с графиком платежей
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="credit-calculator"
            toolName="Кредитный калькулятор"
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
                Параметры кредита
              </h2>
              
              <div className="space-y-6">
                {/* Сумма кредита */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Сумма кредита (₽)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="1000000"
                    min="10000"
                    step="10000"
                  />
                </div>

                {/* Процентная ставка */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Процентная ставка (% годовых)
                  </label>
                  <input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="12"
                    min="0.1"
                    max="50"
                    step="0.1"
                  />
                </div>

                {/* Срок кредита */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Срок кредита (месяцев)
                  </label>
                  <input
                    type="number"
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="12"
                    min="1"
                    max="360"
                  />
                  <div className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {term && `${Math.round(parseInt(term) / 12 * 10) / 10} лет`}
                  </div>
                </div>

                {/* Тип платежей */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Тип платежей
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { value: 'annuity', label: 'Аннуитетные', desc: 'Равные платежи' },
                      { value: 'differentiated', label: 'Дифференцированные', desc: 'Убывающие платежи' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setPaymentType(option.value as PaymentType)}
                        className={`p-4 rounded-lg border-2 transition-colors text-left ${
                          paymentType === option.value
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                            : theme === 'dark'
                              ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className="font-medium">{option.label}</div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                          {option.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={calculateCredit}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Calculator className="w-5 h-5" />
                  <span>Рассчитать кредит</span>
                </button>
              </div>
            </div>

            {/* График платежей */}
            {result && (
              <div className={`mt-8 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    График платежей
                  </h3>
                  <button
                    onClick={() => setShowSchedule(!showSchedule)}
                    className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
                  >
                    {showSchedule ? 'Скрыть' : 'Показать'} график
                  </button>
                </div>

                {showSchedule && (
                  <div className="overflow-x-auto">
                    <table className={`w-full text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      <thead>
                        <tr className={`border-b ${theme === 'dark' ? 'border-gray-600' : 'border-gray-200'}`}>
                          <th className="text-left py-3 px-2">Месяц</th>
                          <th className="text-right py-3 px-2">Платеж</th>
                          <th className="text-right py-3 px-2">Основной долг</th>
                          <th className="text-right py-3 px-2">Проценты</th>
                          <th className="text-right py-3 px-2">Остаток</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.schedule.slice(0, 12).map((item) => (
                          <tr key={item.month} className={`border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}>
                            <td className="py-2 px-2 font-medium">{item.month}</td>
                            <td className="text-right py-2 px-2">{formatNumber(item.payment)}</td>
                            <td className="text-right py-2 px-2">{formatNumber(item.principal)}</td>
                            <td className="text-right py-2 px-2">{formatNumber(item.interest)}</td>
                            <td className="text-right py-2 px-2">{formatNumber(item.balance)}</td>
                          </tr>
                        ))}
                        {result.schedule.length > 12 && (
                          <tr>
                            <td colSpan={5} className={`text-center py-3 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                              ... и еще {result.schedule.length - 12} платежей
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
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
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {paymentType === 'annuity' ? 'Ежемесячный платеж' : 'Первый платеж'}
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatCurrency(result.monthlyPayment)}
                      </div>
                      {paymentType === 'differentiated' && (
                        <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                          Последний: {formatCurrency(result.schedule[result.schedule.length - 1].payment)}
                        </div>
                      )}
                    </div>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Общая сумма выплат
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatCurrency(result.totalAmount)}
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
                      <div className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                        Переплата
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                        {formatCurrency(result.totalInterest)}
                      </div>
                      <div className={`text-xs ${theme === 'dark' ? 'text-red-500' : 'text-red-500'}`}>
                        {result.overpayment.toFixed(1)}% от суммы кредита
                      </div>
                    </div>
                  </div>
                </div>

                {/* Структура платежей */}
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Структура выплат
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Основной долг</span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {formatCurrency(parseFloat(amount))}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Проценты</span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                        {formatCurrency(result.totalInterest)}
                      </span>
                    </div>
                    <div className={`border-t pt-2 ${theme === 'dark' ? 'border-gray-600' : 'border-gray-200'}`}>
                      <div className="flex justify-between items-center">
                        <span className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Итого</span>
                        <span className={`font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                          {formatCurrency(result.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Информация */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Типы платежей
              </h3>
              <div className={`space-y-4 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <div>
                  <div className={`font-medium ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                    Аннуитетные платежи
                  </div>
                  <p>Равные ежемесячные платежи. В начале больше процентов, в конце больше основного долга.</p>
                </div>
                <div>
                  <div className={`font-medium ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                    Дифференцированные платежи
                  </div>
                  <p>Убывающие платежи. Основной долг погашается равными частями, проценты уменьшаются.</p>
                </div>
              </div>
            </div>

            {/* Советы */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                <TrendingDown className="w-5 h-5" />
                <span>Советы</span>
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>• Досрочное погашение значительно снижает переплату</p>
                <p>• Дифференцированные платежи выгоднее при возможности больших выплат в начале</p>
                <p>• Учитывайте дополнительные расходы: страховка, комиссии</p>
                <p>• Сравнивайте предложения разных банков</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}