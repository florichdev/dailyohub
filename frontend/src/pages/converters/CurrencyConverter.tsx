import { useState, useEffect, useRef } from 'react'
import { useSaveHistory } from '@/hooks/useSaveHistory'
import { ArrowLeft, Coins, ArrowUpDown, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface ExchangeRate {
  code: string
  name: string
  rate: number
}

interface CurrencyData {
  [key: string]: {
    name: string
    symbol: string
  }
}

const CURRENCIES: CurrencyData = {
  USD: { name: 'Доллар США', symbol: '$' },
  EUR: { name: 'Евро', symbol: '€' },
  RUB: { name: 'Российский рубль', symbol: '₽' },
  GBP: { name: 'Британский фунт', symbol: '£' },
  JPY: { name: 'Японская йена', symbol: '¥' },
  CNY: { name: 'Китайский юань', symbol: '¥' },
  CHF: { name: 'Швейцарский франк', symbol: 'CHF' },
  CAD: { name: 'Канадский доллар', symbol: 'C$' },
  AUD: { name: 'Австралийский доллар', symbol: 'A$' },
  KZT: { name: 'Казахстанский тенге', symbol: '₸' },
  UAH: { name: 'Украинская гривна', symbol: '₴' },
  BYN: { name: 'Белорусский рубль', symbol: 'Br' }
}

// Моковые курсы валют (в реальном приложении здесь был бы API)
const MOCK_RATES: { [key: string]: number } = {
  USD: 1,
  EUR: 0.85,
  RUB: 75.5,
  GBP: 0.73,
  JPY: 110.2,
  CNY: 6.45,
  CHF: 0.92,
  CAD: 1.25,
  AUD: 1.35,
  KZT: 425.8,
  UAH: 27.5,
  BYN: 2.6
}

export default function CurrencyConverter() {
  const { theme } = useThemeStore()
  const [amount, setAmount] = useState<string>('100')
  const [fromCurrency, setFromCurrency] = useState<string>('USD')
  const [toCurrency, setToCurrency] = useState<string>('RUB')
  const [result, setResult] = useState<number | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const { save } = useSaveHistory('currency-converter', 'Конвертер валют')
  const lastSaved = useRef('')

  const convertCurrency = (amount: number, from: string, to: string): number => {
    // Конвертация через USD как базовую валюту
    const fromRate = MOCK_RATES[from]
    const toRate = MOCK_RATES[to]
    
    if (from === to) return amount
    
    // Сначала конвертируем в USD, затем в целевую валюту
    const usdAmount = amount / fromRate
    return usdAmount * toRate
  }

  useEffect(() => {
    const numAmount = parseFloat(amount)
    if (!isNaN(numAmount) && numAmount > 0) {
      setLoading(true)
      // Имитация задержки API
      setTimeout(() => {
        const convertedAmount = convertCurrency(numAmount, fromCurrency, toCurrency)
        setResult(convertedAmount)
        setLoading(false)
      }, 300)
    } else {
      setResult(null)
    }
  }, [amount, fromCurrency, toCurrency])

  useEffect(() => {
    if (result === null) return
    const key = `${amount}-${fromCurrency}-${toCurrency}-${result}`
    if (lastSaved.current === key) return
    lastSaved.current = key
    save(
      { amount, from: fromCurrency, to: toCurrency },
      { result, fromCurrency, toCurrency }
    )
  }, [result, amount, fromCurrency, toCurrency, save])

  const swapCurrencies = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  const formatCurrency = (value: number, currency: string): string => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const popularPairs = [
    { from: 'USD', to: 'RUB', label: 'USD → RUB' },
    { from: 'EUR', to: 'RUB', label: 'EUR → RUB' },
    { from: 'USD', to: 'EUR', label: 'USD → EUR' },
    { from: 'GBP', to: 'USD', label: 'GBP → USD' }
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/converters" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к конвертерам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex-1 text-center">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Конвертер валют
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Перевод валют по актуальным курсам
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="currency-converter"
            toolName="Конвертер валют"
            category="converters"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основной конвертер */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              <div className="space-y-6">
                {/* Сумма */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Сумма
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
                    placeholder="Введите сумму"
                    min="0"
                    step="0.01"
                  />
                </div>

                {/* Валюты */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Из валюты
                    </label>
                    <select
                      value={fromCurrency}
                      onChange={(e) => setFromCurrency(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-gray-100' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      {Object.entries(CURRENCIES).map(([code, { name }]) => (
                        <option key={code} value={code}>
                          {code} - {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-center">
                    <button
                      onClick={swapCurrencies}
                      className={`p-3 rounded-full transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                      title="Поменять валюты местами"
                    >
                      <ArrowUpDown className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      В валюту
                    </label>
                    <select
                      value={toCurrency}
                      onChange={(e) => setToCurrency(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-gray-100' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      {Object.entries(CURRENCIES).map(([code, { name }]) => (
                        <option key={code} value={code}>
                          {code} - {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Результат */}
                {result !== null && (
                  <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className="text-center">
                      {loading ? (
                        <div className="animate-pulse">
                          <div className={`h-8 ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'} rounded w-48 mx-auto`}></div>
                        </div>
                      ) : (
                        <>
                          <div className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                            {formatCurrency(result, toCurrency)}
                          </div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            {amount} {fromCurrency} = {result.toFixed(2)} {toCurrency}
                          </div>
                          <div className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                            Курс: 1 {fromCurrency} = {(result / parseFloat(amount)).toFixed(4)} {toCurrency}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Боковая панель */}
          <div className="space-y-6">
            {/* Популярные пары */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Популярные пары
              </h3>
              <div className="space-y-3">
                {popularPairs.map((pair, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setFromCurrency(pair.from)
                      setToCurrency(pair.to)
                    }}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'hover:bg-gray-700 text-gray-300 hover:text-gray-100'
                        : 'hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{pair.label}</span>
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                      1 {pair.from} = {convertCurrency(1, pair.from, pair.to).toFixed(4)} {pair.to}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}