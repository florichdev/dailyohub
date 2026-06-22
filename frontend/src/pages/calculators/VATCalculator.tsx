import { useState } from 'react'
import { ArrowLeft, Receipt, Calculator, Plus, Minus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface VATResult {
  baseAmount: number
  vatAmount: number
  totalAmount: number
  vatRate: number
  operation: 'add' | 'extract'
}

type VATRate = 0 | 10 | 18 | 20 | 21 | 23 | 25

const VAT_RATES: { rate: VATRate; label: string; countries: string[] }[] = [
  { rate: 0, label: '0%', countries: ['Без НДС', 'Льготная ставка'] },
  { rate: 10, label: '10%', countries: ['Россия (льготная)', 'Казахстан (льготная)'] },
  { rate: 18, label: '18%', countries: ['Казахстан (стандартная)'] },
  { rate: 20, label: '20%', countries: ['Россия (стандартная)', 'Великобритания'] },
  { rate: 21, label: '21%', countries: ['Нидерланды', 'Чехия'] },
  { rate: 23, label: '23%', countries: ['Польша', 'Ирландия'] },
  { rate: 25, label: '25%', countries: ['Дания', 'Швеция', 'Норвегия'] }
]

export default function VATCalculator() {
  const { theme } = useThemeStore()
  const [amount, setAmount] = useState<string>('10000')
  const [vatRate, setVatRate] = useState<VATRate>(20)
  const [operation, setOperation] = useState<'add' | 'extract'>('add')
  const [result, setResult] = useState<VATResult | null>(null)

  const calculateVAT = () => {
    const inputAmount = parseFloat(amount)
    if (!inputAmount || inputAmount <= 0) return

    let baseAmount: number
    let vatAmount: number
    let totalAmount: number

    if (operation === 'add') {
      // Начисление НДС: к сумме добавляется НДС
      baseAmount = inputAmount
      vatAmount = (baseAmount * vatRate) / 100
      totalAmount = baseAmount + vatAmount
    } else {
      // Выделение НДС: из суммы выделяется НДС
      totalAmount = inputAmount
      baseAmount = totalAmount / (1 + vatRate / 100)
      vatAmount = totalAmount - baseAmount
    }

    setResult({
      baseAmount: Math.round(baseAmount * 100) / 100,
      vatAmount: Math.round(vatAmount * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
      vatRate,
      operation
    })
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const getOperationDescription = (op: 'add' | 'extract'): string => {
    return op === 'add' 
      ? 'Начисление НДС (к сумме добавляется НДС)'
      : 'Выделение НДС (из суммы выделяется НДС)'
  }

  const getFormulaText = (): string => {
    if (!result) return ''
    
    if (result.operation === 'add') {
      return `НДС = ${formatNumber(result.baseAmount)} × ${result.vatRate}% = ${formatNumber(result.vatAmount)}`
    } else {
      return `База = ${formatNumber(result.totalAmount)} ÷ (1 + ${result.vatRate}%) = ${formatNumber(result.baseAmount)}`
    }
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
            Калькулятор НДС
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Выделение и начисление налога на добавленную стоимость
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="vat-calculator"
            toolName="Калькулятор НДС"
            category="calculators"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Форма расчета */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Параметры расчета
              </h2>
              
              <div className="space-y-6">
                {/* Тип операции */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Тип операции
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button
                      onClick={() => setOperation('add')}
                      className={`p-4 rounded-lg border-2 transition-colors text-left ${
                        operation === 'add'
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : theme === 'dark'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <Plus className="w-5 h-5" />
                        <span className="font-medium">Начислить НДС</span>
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        К сумме без НДС добавить налог
                      </div>
                    </button>
                    <button
                      onClick={() => setOperation('extract')}
                      className={`p-4 rounded-lg border-2 transition-colors text-left ${
                        operation === 'extract'
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : theme === 'dark'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <Minus className="w-5 h-5" />
                        <span className="font-medium">Выделить НДС</span>
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        Из суммы с НДС выделить налог
                      </div>
                    </button>
                  </div>
                </div>

                {/* Ставка НДС */}
                <div>
                  <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Ставка НДС
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {VAT_RATES.map((rate) => (
                      <button
                        key={rate.rate}
                        onClick={() => setVatRate(rate.rate)}
                        className={`p-3 rounded-lg border-2 transition-colors text-center ${
                          vatRate === rate.rate
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                            : theme === 'dark'
                              ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className="font-bold text-lg">{rate.label}</div>
                        <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                          {rate.countries[0]}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Сумма */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {operation === 'add' ? 'Сумма без НДС (₽)' : 'Сумма с НДС (₽)'}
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
                    placeholder="10000"
                    min="0"
                    step="0.01"
                  />
                  <div className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {getOperationDescription(operation)}
                  </div>
                </div>

                <button
                  onClick={calculateVAT}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Calculator className="w-5 h-5" />
                  <span>Рассчитать НДС</span>
                </button>

                {/* Результат */}
                {result && (
                  <div className={`mt-8 p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                      Результат расчета
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className={`p-4 rounded-lg text-center ${theme === 'dark' ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                        <div className={`text-sm ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          Сумма без НДС
                        </div>
                        <div className={`text-xl font-bold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                          {formatCurrency(result.baseAmount)}
                        </div>
                      </div>

                      <div className={`p-4 rounded-lg text-center ${theme === 'dark' ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
                        <div className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                          Сумма НДС ({result.vatRate}%)
                        </div>
                        <div className={`text-xl font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                          {formatCurrency(result.vatAmount)}
                        </div>
                      </div>

                      <div className={`p-4 rounded-lg text-center ${theme === 'dark' ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
                        <div className={`text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                          Сумма с НДС
                        </div>
                        <div className={`text-xl font-bold ${theme === 'dark' ? 'text-green-300' : 'text-green-700'}`}>
                          {formatCurrency(result.totalAmount)}
                        </div>
                      </div>
                    </div>

                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-100'}`}>
                      <div className={`text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Формула расчета:
                      </div>
                      <div className={`font-mono text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                        {getFormulaText()}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Справочная информация */}
          <div className="space-y-6">
            {/* Ставки НДС по странам */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Ставки НДС по странам
              </h3>
              <div className="space-y-3">
                {VAT_RATES.filter(rate => rate.rate > 0).map((rate) => (
                  <div key={rate.rate}>
                    <div className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      {rate.label}
                    </div>
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {rate.countries.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Примеры расчетов */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Примеры расчетов
              </h3>
              <div className={`space-y-4 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <div>
                  <div className="font-medium">Начисление НДС 20%:</div>
                  <div>1000₽ + 200₽ = 1200₽</div>
                </div>
                <div>
                  <div className="font-medium">Выделение НДС 20%:</div>
                  <div>1200₽ ÷ 1.2 = 1000₽ + 200₽</div>
                </div>
                <div>
                  <div className="font-medium">НДС 10% (льготная):</div>
                  <div>Продукты, лекарства, детские товары</div>
                </div>
              </div>
            </div>

            {/* Информация о НДС */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                О налоге НДС
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>
                  НДС (налог на добавленную стоимость) - косвенный налог, который включается в цену товаров и услуг.
                </p>
                <p>
                  В России действуют ставки 0%, 10% и 20%. Стандартная ставка - 20%.
                </p>
                <p>
                  Льготная ставка 10% применяется к социально значимым товарам.
                </p>
              </div>
            </div>

            {/* Полезные формулы */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Формулы расчета
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <div>
                  <div className="font-medium">Начисление НДС:</div>
                  <div className="font-mono">НДС = Сумма × Ставка / 100</div>
                  <div className="font-mono">Итого = Сумма + НДС</div>
                </div>
                <div>
                  <div className="font-medium">Выделение НДС:</div>
                  <div className="font-mono">База = Сумма / (1 + Ставка/100)</div>
                  <div className="font-mono">НДС = Сумма - База</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}