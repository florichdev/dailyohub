import { useState, useEffect } from 'react'
import { ArrowLeft, Ruler, ArrowUpDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton'
import { useThemeStore } from '@/stores/useThemeStore'

type UnitCategory = 'length' | 'weight' | 'area' | 'volume'

const unitCategories = {
  length: {
    name: 'Длина',
    baseUnit: 'метр',
    units: [
      { id: 'mm', name: 'Миллиметр', symbol: 'мм', toBase: 0.001 },
      { id: 'cm', name: 'Сантиметр', symbol: 'см', toBase: 0.01 },
      { id: 'm', name: 'Метр', symbol: 'м', toBase: 1 },
      { id: 'km', name: 'Километр', symbol: 'км', toBase: 1000 },
      { id: 'in', name: 'Дюйм', symbol: 'дюйм', toBase: 0.0254 },
      { id: 'ft', name: 'Фут', symbol: 'фут', toBase: 0.3048 },
      { id: 'yd', name: 'Ярд', symbol: 'ярд', toBase: 0.9144 },
      { id: 'mi', name: 'Миля', symbol: 'миля', toBase: 1609.344 },
    ]
  },
  weight: {
    name: 'Вес',
    baseUnit: 'килограмм',
    units: [
      { id: 'mg', name: 'Миллиграмм', symbol: 'мг', toBase: 0.000001 },
      { id: 'g', name: 'Грамм', symbol: 'г', toBase: 0.001 },
      { id: 'kg', name: 'Килограмм', symbol: 'кг', toBase: 1 },
      { id: 't', name: 'Тонна', symbol: 'т', toBase: 1000 },
      { id: 'oz', name: 'Унция', symbol: 'унц', toBase: 0.0283495 },
      { id: 'lb', name: 'Фунт', symbol: 'фунт', toBase: 0.453592 },
      { id: 'st', name: 'Стоун', symbol: 'стоун', toBase: 6.35029 },
    ]
  },
  area: {
    name: 'Площадь',
    baseUnit: 'квадратный метр',
    units: [
      { id: 'mm2', name: 'Кв. миллиметр', symbol: 'мм²', toBase: 0.000001 },
      { id: 'cm2', name: 'Кв. сантиметр', symbol: 'см²', toBase: 0.0001 },
      { id: 'm2', name: 'Кв. метр', symbol: 'м²', toBase: 1 },
      { id: 'km2', name: 'Кв. километр', symbol: 'км²', toBase: 1000000 },
      { id: 'ha', name: 'Гектар', symbol: 'га', toBase: 10000 },
      { id: 'acre', name: 'Акр', symbol: 'акр', toBase: 4046.86 },
      { id: 'in2', name: 'Кв. дюйм', symbol: 'дюйм²', toBase: 0.00064516 },
      { id: 'ft2', name: 'Кв. фут', symbol: 'фут²', toBase: 0.092903 },
    ]
  },
  volume: {
    name: 'Объём',
    baseUnit: 'литр',
    units: [
      { id: 'ml', name: 'Миллилитр', symbol: 'мл', toBase: 0.001 },
      { id: 'l', name: 'Литр', symbol: 'л', toBase: 1 },
      { id: 'm3', name: 'Куб. метр', symbol: 'м³', toBase: 1000 },
      { id: 'gal_us', name: 'Галлон (США)', symbol: 'гал', toBase: 3.78541 },
      { id: 'gal_uk', name: 'Галлон (Великобритания)', symbol: 'гал', toBase: 4.54609 },
      { id: 'qt', name: 'Кварта', symbol: 'кварта', toBase: 0.946353 },
      { id: 'pt', name: 'Пинта', symbol: 'пинта', toBase: 0.473176 },
      { id: 'cup', name: 'Чашка', symbol: 'чашка', toBase: 0.236588 },
    ]
  }
}

export default function UnitsConverter() {
  const { theme } = useThemeStore()
  const [category, setCategory] = useState<UnitCategory>('length')
  const [fromUnit, setFromUnit] = useState('')
  const [toUnit, setToUnit] = useState('')
  const [fromValue, setFromValue] = useState('')
  const [toValue, setToValue] = useState('')

  useEffect(() => {
    const units = unitCategories[category].units
    setFromUnit(units[0].id)
    setToUnit(units[1].id)
    setFromValue('')
    setToValue('')
  }, [category])

  useEffect(() => {
    if (fromValue && fromUnit && toUnit) {
      convertValue(parseFloat(fromValue), fromUnit, toUnit)
    } else {
      setToValue('')
    }
  }, [fromValue, fromUnit, toUnit])

  const convertValue = (value: number, from: string, to: string) => {
    if (isNaN(value)) {
      setToValue('')
      return
    }

    const units = unitCategories[category].units
    const fromUnitData = units.find(u => u.id === from)
    const toUnitData = units.find(u => u.id === to)

    if (!fromUnitData || !toUnitData) return

    // Конвертируем в базовую единицу, затем в целевую
    const baseValue = value * fromUnitData.toBase
    const result = baseValue / toUnitData.toBase

    setToValue(result.toLocaleString('ru-RU', { 
      maximumFractionDigits: 10,
      minimumFractionDigits: 0
    }))
  }

  const swapUnits = () => {
    const tempUnit = fromUnit
    
    setFromUnit(toUnit)
    setToUnit(tempUnit)
    setFromValue(toValue.replace(/\s/g, ''))
  }

  const currentUnits = unitCategories[category].units

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/converters" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к конвертерам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex-1 text-center">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Конвертер единиц
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Перевод между различными единицами измерения
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="units-converter"
            toolName="Конвертер единиц"
            category="converters"
          />
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg shadow-lg p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="space-y-8">
          {/* Выбор категории */}
          <div>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>Выберите категорию</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(unitCategories).map(([key, cat]) => (
                <button
                  key={key}
                  onClick={() => setCategory(key as UnitCategory)}
                  className={`p-3 rounded-lg border-2 transition-colors text-sm font-medium ${
                    category === key
                      ? theme === 'dark'
                        ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                        : 'border-primary-500 bg-primary-50 text-primary-700'
                      : theme === 'dark'
                        ? 'border-gray-600 hover:border-gray-500 text-gray-300'
                        : 'border-gray-300 hover:border-gray-400 text-gray-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Конвертер */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            {/* Исходное значение */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Из
              </label>
              <div className="space-y-3">
                <input
                  type="number"
                  value={fromValue}
                  onChange={(e) => setFromValue(e.target.value)}
                  placeholder="Введите значение"
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  {currentUnits.map(unit => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Кнопка обмена */}
            <div className="flex justify-center md:block">
              <button
                onClick={swapUnits}
                className={`p-3 rounded-lg transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
                title="Поменять местами"
              >
                <ArrowUpDown className="w-5 h-5" />
              </button>
            </div>

            {/* Результат */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                В
              </label>
              <div className="space-y-3">
                <input
                  type="text"
                  value={toValue}
                  readOnly
                  placeholder="Результат"
                  className={`w-full px-4 py-3 border rounded-lg font-mono ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-gray-50 border-gray-300 text-gray-900'
                  }`}
                />
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  {currentUnits.map(unit => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Быстрые конверсии */}
          {fromValue && (
            <div className={`rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className={`font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>Быстрые конверсии</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {currentUnits.slice(0, 6).map(unit => {
                  if (unit.id === fromUnit) return null
                  
                  const value = parseFloat(fromValue)
                  if (isNaN(value)) return null
                  
                  const fromUnitData = currentUnits.find(u => u.id === fromUnit)
                  if (!fromUnitData) return null
                  
                  const baseValue = value * fromUnitData.toBase
                  const result = baseValue / unit.toBase
                  
                  return (
                    <div key={unit.id} className={`p-3 rounded border text-sm ${
                      theme === 'dark'
                        ? 'bg-gray-800 border-gray-600'
                        : 'bg-white border-gray-200'
                    }`}>
                      <div className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>{unit.name}</div>
                      <div className={`font-mono ${theme === 'dark' ? 'text-primary-400' : 'text-primary-600'}`}>
                        {result.toLocaleString('ru-RU', { 
                          maximumFractionDigits: 6,
                          minimumFractionDigits: 0
                        })} {unit.symbol}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>Поддерживаемые единицы</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(unitCategories).map(([key, cat]) => (
            <div key={key}>
              <h3 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>{cat.name}</h3>
              <div className={`space-y-1 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {cat.units.map(unit => (
                  <div key={unit.id} className="flex justify-between">
                    <span>{unit.name}</span>
                    <span className="font-mono">{unit.symbol}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}