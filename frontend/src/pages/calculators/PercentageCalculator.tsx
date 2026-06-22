import { useState, useEffect } from 'react'
import FavoriteButton from '@/components/FavoriteButton'
import ToolPageLayout from '@/components/Layout/ToolPageLayout'
import ExportPdfButton from '@/components/UI/ExportPdfButton'
import { useSaveHistory } from '@/hooks/useSaveHistory'
import { useThemeStore } from '@/stores/useThemeStore'

interface CalculationResult {
  value: number
  formula: string
  explanation: string
}

export default function PercentageCalculator() {
  const { theme } = useThemeStore()
  const [activeTab, setActiveTab] = useState<'percent-of' | 'what-percent' | 'percent-change'>('percent-of')
  const [result, setResult] = useState<CalculationResult | null>(null)
  const { save } = useSaveHistory('percentage-calculator', 'Калькулятор процентов')

  useEffect(() => {
    if (!result) return
    save(
      { tab: activeTab },
      { value: result.value, formula: result.formula, explanation: result.explanation }
    )
  }, [result, activeTab, save])

  const calculatePercentOf = (percent: number, number: number): CalculationResult => {
    const value = (percent / 100) * number
    return {
      value,
      formula: `${percent}% × ${number} = ${value}`,
      explanation: `${percent}% от ${number} равно ${value}`
    }
  }

  const calculateWhatPercent = (part: number, whole: number): CalculationResult => {
    const value = (part / whole) * 100
    return {
      value,
      formula: `(${part} ÷ ${whole}) × 100 = ${value}%`,
      explanation: `${part} составляет ${value.toFixed(2)}% от ${whole}`
    }
  }

  const calculatePercentChange = (oldValue: number, newValue: number): CalculationResult => {
    const value = ((newValue - oldValue) / oldValue) * 100
    const change = value > 0 ? 'увеличение' : 'уменьшение'
    return {
      value: Math.abs(value),
      formula: `((${newValue} - ${oldValue}) ÷ ${oldValue}) × 100 = ${value}%`,
      explanation: `${change} на ${Math.abs(value).toFixed(2)}%`
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    try {
      switch (activeTab) {
        case 'percent-of': {
          const percent = Number(formData.get('percent'))
          const number = Number(formData.get('number'))
          if (percent && number) {
            setResult(calculatePercentOf(percent, number))
          }
          break
        }
        case 'what-percent': {
          const part = Number(formData.get('part'))
          const whole = Number(formData.get('whole'))
          if (part && whole && whole !== 0) {
            setResult(calculateWhatPercent(part, whole))
          }
          break
        }
        case 'percent-change': {
          const oldValue = Number(formData.get('oldValue'))
          const newValue = Number(formData.get('newValue'))
          if (oldValue && newValue && oldValue !== 0) {
            setResult(calculatePercentChange(oldValue, newValue))
          }
          break
        }
      }
    } catch (error) {
      console.error('Ошибка расчета:', error)
    }
  }

  const tabs = [
    { id: 'percent-of', label: 'Процент от числа' },
    { id: 'what-percent', label: 'Какой процент' },
    { id: 'percent-change', label: 'Изменение в %' }
  ] as const

  const sidebar = (
    <div className="card">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Примеры использования</h3>
      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-gray-700 dark:text-gray-300">Скидка в магазине</p>
          <p className="text-gray-600 dark:text-gray-400">20% от 1000₽ = 200₽</p>
        </div>
        <div>
          <p className="font-medium text-gray-700 dark:text-gray-300">НДС</p>
          <p className="text-gray-600 dark:text-gray-400">20% от суммы без НДС</p>
        </div>
        <div>
          <p className="font-medium text-gray-700 dark:text-gray-300">Чаевые</p>
          <p className="text-gray-600 dark:text-gray-400">10-15% от суммы счета</p>
        </div>
      </div>
    </div>
  )

  return (
    <ToolPageLayout
      category="Калькуляторы"
      categoryPath="/calculators"
      toolName="Калькулятор процентов"
      sidebar={sidebar}
    >
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Калькулятор процентов</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Быстрый расчёт процентов, скидок и наценок</p>
        <div className="flex justify-center gap-3 mt-4">
          <FavoriteButton
            toolId="percentage-calculator"
            toolName="Калькулятор процентов"
            category="calculators"
          />
          {result && <ExportPdfButton title="Калькулятор процентов" contentId="percentage-result" />}
        </div>
      </div>

      <div className="card">
            <div className={`flex space-x-1 mb-6 p-1 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? theme === 'dark' 
                        ? 'bg-gray-600 text-gray-100 shadow-sm'
                        : 'bg-white text-gray-900 shadow-sm'
                      : theme === 'dark'
                        ? 'text-gray-300 hover:text-gray-100'
                        : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {activeTab === 'percent-of' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Процент (%)
                    </label>
                    <input
                      type="number"
                      name="percent"
                      step="0.01"
                      className="input-field"
                      placeholder="Введите процент"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      От числа
                    </label>
                    <input
                      type="number"
                      name="number"
                      step="0.01"
                      className="input-field"
                      placeholder="Введите число"
                      required
                    />
                  </div>
                </>
              )}

              {activeTab === 'what-percent' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Число
                    </label>
                    <input
                      type="number"
                      name="part"
                      step="0.01"
                      className="input-field"
                      placeholder="Введите число"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      От числа
                    </label>
                    <input
                      type="number"
                      name="whole"
                      step="0.01"
                      className="input-field"
                      placeholder="Введите общее число"
                      required
                    />
                  </div>
                </>
              )}

              {activeTab === 'percent-change' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Старое значение
                    </label>
                    <input
                      type="number"
                      name="oldValue"
                      step="0.01"
                      className="input-field"
                      placeholder="Введите старое значение"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Новое значение
                    </label>
                    <input
                      type="number"
                      name="newValue"
                      step="0.01"
                      className="input-field"
                      placeholder="Введите новое значение"
                      required
                    />
                  </div>
                </>
              )}

              <button type="submit" className="btn-primary w-full">
                Рассчитать
              </button>
            </form>

            {result && (
              <div id="percentage-result" className={`mt-6 p-4 rounded-lg border ${
                theme === 'dark' ? 'bg-primary-900/20 border-primary-800' : 'bg-primary-50 border-primary-200'
              }`}>
                <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-primary-200' : 'text-primary-900'}`}>Результат:</h3>
                <p className="text-2xl font-bold text-primary-700 dark:text-primary-300 mb-2">
                  {result.value.toLocaleString('ru-RU', { maximumFractionDigits: 2 })}
                  {activeTab !== 'percent-of' && '%'}
                </p>
                <p className="text-sm text-primary-600 dark:text-primary-400 mb-1">{result.explanation}</p>
                <p className="text-xs text-primary-500 dark:text-primary-500 font-mono">{result.formula}</p>
              </div>
            )}
      </div>
    </ToolPageLayout>
  )
}