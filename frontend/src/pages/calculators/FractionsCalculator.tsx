import { useState } from 'react'
import { ArrowLeft, Plus, Minus, X, Divide } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton'
import { useThemeStore } from '@/stores/useThemeStore'

interface Fraction {
  numerator: number
  denominator: number
}

export default function FractionsCalculator() {
  const { theme } = useThemeStore()
  const [fraction1, setFraction1] = useState<Fraction>({ numerator: 0, denominator: 1 })
  const [fraction2, setFraction2] = useState<Fraction>({ numerator: 0, denominator: 1 })
  const [operation, setOperation] = useState<'add' | 'subtract' | 'multiply' | 'divide'>('add')
  const [result, setResult] = useState<Fraction | null>(null)

  const gcd = (a: number, b: number): number => {
    return b === 0 ? Math.abs(a) : gcd(b, a % b)
  }

  const simplifyFraction = (fraction: Fraction): Fraction => {
    if (fraction.numerator === 0) return { numerator: 0, denominator: 1 }
    
    const divisor = gcd(fraction.numerator, fraction.denominator)
    let num = fraction.numerator / divisor
    let den = fraction.denominator / divisor
    
    if (den < 0) {
      num = -num
      den = -den
    }
    
    return { numerator: num, denominator: den }
  }

  const calculate = () => {
    if (fraction1.denominator === 0 || fraction2.denominator === 0) {
      alert('Знаменатель не может быть равен нулю!')
      return
    }

    let resultFraction: Fraction

    switch (operation) {
      case 'add':
        resultFraction = {
          numerator: fraction1.numerator * fraction2.denominator + fraction2.numerator * fraction1.denominator,
          denominator: fraction1.denominator * fraction2.denominator
        }
        break
      case 'subtract':
        resultFraction = {
          numerator: fraction1.numerator * fraction2.denominator - fraction2.numerator * fraction1.denominator,
          denominator: fraction1.denominator * fraction2.denominator
        }
        break
      case 'multiply':
        resultFraction = {
          numerator: fraction1.numerator * fraction2.numerator,
          denominator: fraction1.denominator * fraction2.denominator
        }
        break
      case 'divide':
        if (fraction2.numerator === 0) {
          alert('Деление на ноль невозможно!')
          return
        }
        resultFraction = {
          numerator: fraction1.numerator * fraction2.denominator,
          denominator: fraction1.denominator * fraction2.numerator
        }
        break
    }

    setResult(simplifyFraction(resultFraction))
  }

  const formatFraction = (fraction: Fraction) => {
    if (fraction.denominator === 1) {
      return fraction.numerator.toString()
    }
    return `${fraction.numerator}/${fraction.denominator}`
  }

  const getOperationSymbol = () => {
    switch (operation) {
      case 'add': return '+'
      case 'subtract': return '−'
      case 'multiply': return '×'
      case 'divide': return '÷'
    }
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
            Калькулятор дробей
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Сложение, вычитание, умножение и деление обыкновенных дробей
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="fractions-calculator"
            toolName="Калькулятор дробей"
            category="calculators"
          />
        </div>
      </div>

      <div className={`max-w-2xl mx-auto ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-8`}>
        <div className="space-y-6">
          {/* Первая дробь */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Первая дробь
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={fraction1.numerator || ''}
                onChange={(e) => setFraction1(prev => ({ ...prev, numerator: parseInt(e.target.value) || 0 }))}
                className={`w-20 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="0"
              />
              <span className={`text-2xl ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}`}>/</span>
              <input
                type="number"
                value={fraction1.denominator || ''}
                onChange={(e) => setFraction1(prev => ({ ...prev, denominator: parseInt(e.target.value) || 1 }))}
                className={`w-20 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="1"
              />
            </div>
          </div>

          {/* Операция */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Операция
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setOperation('add')}
                className={`flex items-center justify-center w-12 h-12 rounded-lg border-2 transition-colors ${
                  operation === 'add' 
                    ? theme === 'dark'
                      ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                      : 'border-primary-500 bg-primary-50 text-primary-600'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <Plus className="w-6 h-6" />
              </button>
              <button
                onClick={() => setOperation('subtract')}
                className={`flex items-center justify-center w-12 h-12 rounded-lg border-2 transition-colors ${
                  operation === 'subtract' 
                    ? theme === 'dark'
                      ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                      : 'border-primary-500 bg-primary-50 text-primary-600'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <Minus className="w-6 h-6" />
              </button>
              <button
                onClick={() => setOperation('multiply')}
                className={`flex items-center justify-center w-12 h-12 rounded-lg border-2 transition-colors ${
                  operation === 'multiply' 
                    ? theme === 'dark'
                      ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                      : 'border-primary-500 bg-primary-50 text-primary-600'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <X className="w-6 h-6" />
              </button>
              <button
                onClick={() => setOperation('divide')}
                className={`flex items-center justify-center w-12 h-12 rounded-lg border-2 transition-colors ${
                  operation === 'divide' 
                    ? theme === 'dark'
                      ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                      : 'border-primary-500 bg-primary-50 text-primary-600'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <Divide className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Вторая дробь */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Вторая дробь
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={fraction2.numerator || ''}
                onChange={(e) => setFraction2(prev => ({ ...prev, numerator: parseInt(e.target.value) || 0 }))}
                className={`w-20 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="0"
              />
              <span className={`text-2xl ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}`}>/</span>
              <input
                type="number"
                value={fraction2.denominator || ''}
                onChange={(e) => setFraction2(prev => ({ ...prev, denominator: parseInt(e.target.value) || 1 }))}
                className={`w-20 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="1"
              />
            </div>
          </div>

          <button
            onClick={calculate}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Вычислить
          </button>

          {result && (
            <div className={`mt-6 p-4 rounded-lg border ${theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'}`}>
              <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-green-400' : 'text-green-800'}`}>Результат:</h3>
              <div className="text-center">
                <div className={`text-2xl font-mono ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                  {formatFraction(fraction1)} {getOperationSymbol()} {formatFraction(fraction2)} = <span className={`font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>{formatFraction(result)}</span>
                </div>
                {result.denominator !== 1 && (
                  <div className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Десятичное: {(result.numerator / result.denominator).toFixed(4)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>Как работать с дробями</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Сложение и вычитание</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Приводим дроби к общему знаменателю, затем складываем или вычитаем числители.
            </p>
          </div>
          <div>
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Умножение</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Умножаем числители между собой и знаменатели между собой.
            </p>
          </div>
          <div>
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Деление</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Умножаем первую дробь на обратную ко второй дроби.
            </p>
          </div>
          <div>
            <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Упрощение</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Результат автоматически упрощается до несократимой дроби.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}