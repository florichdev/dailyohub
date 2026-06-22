import { useState } from 'react'
import { ArrowLeft, Square, Calculator, Ruler } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

type ShapeType = 'square' | 'rectangle' | 'circle' | 'triangle' | 'trapezoid' | 'cube' | 'sphere' | 'cylinder' | 'cone' | 'pyramid'
type CalculationType = 'area' | 'volume'

interface ShapeResult {
  area?: number
  volume?: number
  perimeter?: number
  formula: string
  description: string
}

interface ShapeConfig {
  name: string
  type: CalculationType
  fields: Array<{
    name: string
    label: string
    placeholder: string
    unit: string
  }>
  icon: string
}

const SHAPES: Record<ShapeType, ShapeConfig> = {
  square: {
    name: 'Квадрат',
    type: 'area',
    fields: [{ name: 'side', label: 'Сторона', placeholder: '10', unit: 'см' }],
    icon: '⬜'
  },
  rectangle: {
    name: 'Прямоугольник',
    type: 'area',
    fields: [
      { name: 'length', label: 'Длина', placeholder: '15', unit: 'см' },
      { name: 'width', label: 'Ширина', placeholder: '10', unit: 'см' }
    ],
    icon: '▭'
  },
  circle: {
    name: 'Круг',
    type: 'area',
    fields: [{ name: 'radius', label: 'Радиус', placeholder: '5', unit: 'см' }],
    icon: '⭕'
  },
  triangle: {
    name: 'Треугольник',
    type: 'area',
    fields: [
      { name: 'base', label: 'Основание', placeholder: '12', unit: 'см' },
      { name: 'height', label: 'Высота', placeholder: '8', unit: 'см' }
    ],
    icon: '🔺'
  },
  trapezoid: {
    name: 'Трапеция',
    type: 'area',
    fields: [
      { name: 'base1', label: 'Основание 1', placeholder: '10', unit: 'см' },
      { name: 'base2', label: 'Основание 2', placeholder: '6', unit: 'см' },
      { name: 'height', label: 'Высота', placeholder: '4', unit: 'см' }
    ],
    icon: '⏢'
  },
  cube: {
    name: 'Куб',
    type: 'volume',
    fields: [{ name: 'side', label: 'Сторона', placeholder: '5', unit: 'см' }],
    icon: '🧊'
  },
  sphere: {
    name: 'Сфера',
    type: 'volume',
    fields: [{ name: 'radius', label: 'Радиус', placeholder: '3', unit: 'см' }],
    icon: '🔮'
  },
  cylinder: {
    name: 'Цилиндр',
    type: 'volume',
    fields: [
      { name: 'radius', label: 'Радиус', placeholder: '4', unit: 'см' },
      { name: 'height', label: 'Высота', placeholder: '10', unit: 'см' }
    ],
    icon: '🥫'
  },
  cone: {
    name: 'Конус',
    type: 'volume',
    fields: [
      { name: 'radius', label: 'Радиус', placeholder: '3', unit: 'см' },
      { name: 'height', label: 'Высота', placeholder: '8', unit: 'см' }
    ],
    icon: '🍦'
  },
  pyramid: {
    name: 'Пирамида',
    type: 'volume',
    fields: [
      { name: 'base', label: 'Сторона основания', placeholder: '6', unit: 'см' },
      { name: 'height', label: 'Высота', placeholder: '9', unit: 'см' }
    ],
    icon: '🔺'
  }
}

export default function AreaCalculator() {
  const { theme } = useThemeStore()
  const [selectedShape, setSelectedShape] = useState<ShapeType>('square')
  const [calculationType, setCalculationType] = useState<CalculationType>('area')
  const [values, setValues] = useState<Record<string, string>>({})
  const [result, setResult] = useState<ShapeResult | null>(null)

  const calculateShape = () => {
    const shape = SHAPES[selectedShape]
    const numValues: Record<string, number> = {}
    
    // Конвертируем строки в числа
    for (const field of shape.fields) {
      const value = parseFloat(values[field.name] || '0')
      if (isNaN(value) || value <= 0) {
        alert(`Введите корректное значение для поля "${field.label}"`)
        return
      }
      numValues[field.name] = value
    }

    let shapeResult: ShapeResult

    switch (selectedShape) {
      case 'square': {
        const side = numValues.side
        shapeResult = {
          area: side * side,
          perimeter: 4 * side,
          formula: `S = a² = ${side}² = ${side * side}`,
          description: `Площадь квадрата со стороной ${side} см`
        }
        break
      }
      case 'rectangle': {
        const { length, width } = numValues
        shapeResult = {
          area: length * width,
          perimeter: 2 * (length + width),
          formula: `S = a × b = ${length} × ${width} = ${length * width}`,
          description: `Площадь прямоугольника ${length}×${width} см`
        }
        break
      }
      case 'circle': {
        const radius = numValues.radius
        const area = Math.PI * radius * radius
        const perimeter = 2 * Math.PI * radius
        shapeResult = {
          area,
          perimeter,
          formula: `S = πr² = π × ${radius}² = ${area.toFixed(2)}`,
          description: `Площадь круга с радиусом ${radius} см`
        }
        break
      }
      case 'triangle': {
        const { base, height } = numValues
        shapeResult = {
          area: (base * height) / 2,
          formula: `S = (a × h) / 2 = (${base} × ${height}) / 2 = ${(base * height) / 2}`,
          description: `Площадь треугольника с основанием ${base} см и высотой ${height} см`
        }
        break
      }
      case 'trapezoid': {
        const { base1, base2, height } = numValues
        const area = ((base1 + base2) * height) / 2
        shapeResult = {
          area,
          formula: `S = ((a + b) × h) / 2 = ((${base1} + ${base2}) × ${height}) / 2 = ${area}`,
          description: `Площадь трапеции с основаниями ${base1} см и ${base2} см, высотой ${height} см`
        }
        break
      }
      case 'cube': {
        const side = numValues.side
        const volume = side * side * side
        const area = 6 * side * side
        shapeResult = {
          volume,
          area,
          formula: `V = a³ = ${side}³ = ${volume}`,
          description: `Объем куба со стороной ${side} см`
        }
        break
      }
      case 'sphere': {
        const radius = numValues.radius
        const volume = (4 / 3) * Math.PI * radius * radius * radius
        const area = 4 * Math.PI * radius * radius
        shapeResult = {
          volume,
          area,
          formula: `V = (4/3)πr³ = (4/3)π × ${radius}³ = ${volume.toFixed(2)}`,
          description: `Объем сферы с радиусом ${radius} см`
        }
        break
      }
      case 'cylinder': {
        const { radius, height } = numValues
        const volume = Math.PI * radius * radius * height
        const area = 2 * Math.PI * radius * (radius + height)
        shapeResult = {
          volume,
          area,
          formula: `V = πr²h = π × ${radius}² × ${height} = ${volume.toFixed(2)}`,
          description: `Объем цилиндра с радиусом ${radius} см и высотой ${height} см`
        }
        break
      }
      case 'cone': {
        const { radius, height } = numValues
        const volume = (1 / 3) * Math.PI * radius * radius * height
        shapeResult = {
          volume,
          formula: `V = (1/3)πr²h = (1/3)π × ${radius}² × ${height} = ${volume.toFixed(2)}`,
          description: `Объем конуса с радиусом ${radius} см и высотой ${height} см`
        }
        break
      }
      case 'pyramid': {
        const { base, height } = numValues
        const volume = (1 / 3) * base * base * height
        shapeResult = {
          volume,
          formula: `V = (1/3)a²h = (1/3) × ${base}² × ${height} = ${volume.toFixed(2)}`,
          description: `Объем пирамиды с основанием ${base} см и высотой ${height} см`
        }
        break
      }
      default:
        return
    }

    setResult(shapeResult)
  }

  const handleValueChange = (fieldName: string, value: string) => {
    setValues(prev => ({ ...prev, [fieldName]: value }))
  }

  const getShapesByType = (type: CalculationType) => {
    return Object.entries(SHAPES).filter(([_, config]) => config.type === type)
  }

  const formatNumber = (num: number): string => {
    return num.toFixed(2).replace(/\.?0+$/, '')
  }

  const currentShape = SHAPES[selectedShape]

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
            Калькулятор площади и объема
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Расчет площади и объема геометрических фигур
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="area-calculator"
            toolName="Калькулятор площади"
            category="calculators"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Форма расчета */}
          <div className="lg:col-span-2">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-8`}>
              {/* Переключатель типа расчета */}
              <div className="mb-6">
                <div className={`inline-flex rounded-lg p-1 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <button
                    onClick={() => {
                      setCalculationType('area')
                      setSelectedShape('square')
                      setValues({})
                      setResult(null)
                    }}
                    className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                      calculationType === 'area'
                        ? 'bg-primary-600 text-white'
                        : theme === 'dark'
                          ? 'text-gray-400 hover:text-gray-200'
                          : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Площадь
                  </button>
                  <button
                    onClick={() => {
                      setCalculationType('volume')
                      setSelectedShape('cube')
                      setValues({})
                      setResult(null)
                    }}
                    className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                      calculationType === 'volume'
                        ? 'bg-primary-600 text-white'
                        : theme === 'dark'
                          ? 'text-gray-400 hover:text-gray-200'
                          : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Объем
                  </button>
                </div>
              </div>

              {/* Выбор фигуры */}
              <div className="mb-6">
                <label className={`block text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Выберите фигуру
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {getShapesByType(calculationType).map(([shapeKey, config]) => (
                    <button
                      key={shapeKey}
                      onClick={() => {
                        setSelectedShape(shapeKey as ShapeType)
                        setValues({})
                        setResult(null)
                      }}
                      className={`p-4 rounded-lg border-2 transition-colors text-center ${
                        selectedShape === shapeKey
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : theme === 'dark'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div className="text-2xl mb-2">{config.icon}</div>
                      <div className="font-medium text-sm">{config.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Поля ввода */}
              <div className="space-y-4 mb-6">
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                  Параметры {currentShape.name.toLowerCase()}
                </h3>
                {currentShape.fields.map((field) => (
                  <div key={field.name}>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {field.label} ({field.unit})
                    </label>
                    <input
                      type="number"
                      value={values[field.name] || ''}
                      onChange={(e) => handleValueChange(field.name, e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder={field.placeholder}
                      min="0"
                      step="0.1"
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={calculateShape}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Calculator className="w-5 h-5" />
                <span>Рассчитать</span>
              </button>

              {/* Результат */}
              {result && (
                <div className={`mt-8 p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Результат расчета
                  </h3>
                  <div className="space-y-3">
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {result.description}
                    </div>
                    
                    {result.area && (
                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                        <div className={`text-sm ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          Площадь
                        </div>
                        <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                          {formatNumber(result.area)} см²
                        </div>
                      </div>
                    )}

                    {result.volume && (
                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
                        <div className={`text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                          Объем
                        </div>
                        <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-300' : 'text-green-700'}`}>
                          {formatNumber(result.volume)} см³
                        </div>
                      </div>
                    )}

                    {result.perimeter && (
                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-purple-900/20 border border-purple-800' : 'bg-purple-50 border border-purple-200'}`}>
                        <div className={`text-sm ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                          Периметр
                        </div>
                        <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-300' : 'text-purple-700'}`}>
                          {formatNumber(result.perimeter)} см
                        </div>
                      </div>
                    )}

                    <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-100'}`}>
                      <div className={`text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Формула:
                      </div>
                      <div className={`font-mono text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                        {result.formula}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Справочная информация */}
          <div className="space-y-6">
            {/* Формулы */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                <Ruler className="w-5 h-5" />
                <span>Формулы {calculationType === 'area' ? 'площади' : 'объема'}</span>
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {calculationType === 'area' ? (
                  <>
                    <div><strong>Квадрат:</strong> S = a²</div>
                    <div><strong>Прямоугольник:</strong> S = a × b</div>
                    <div><strong>Круг:</strong> S = πr²</div>
                    <div><strong>Треугольник:</strong> S = (a × h) / 2</div>
                    <div><strong>Трапеция:</strong> S = ((a + b) × h) / 2</div>
                  </>
                ) : (
                  <>
                    <div><strong>Куб:</strong> V = a³</div>
                    <div><strong>Сфера:</strong> V = (4/3)πr³</div>
                    <div><strong>Цилиндр:</strong> V = πr²h</div>
                    <div><strong>Конус:</strong> V = (1/3)πr²h</div>
                    <div><strong>Пирамида:</strong> V = (1/3)a²h</div>
                  </>
                )}
              </div>
            </div>

            {/* Единицы измерения */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Единицы измерения
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <div>
                  <div className="font-medium">Площадь:</div>
                  <div>• см² (квадратные сантиметры)</div>
                  <div>• м² (квадратные метры)</div>
                  <div>• км² (квадратные километры)</div>
                </div>
                <div>
                  <div className="font-medium">Объем:</div>
                  <div>• см³ (кубические сантиметры)</div>
                  <div>• м³ (кубические метры)</div>
                  <div>• л (литры) = 1000 см³</div>
                </div>
              </div>
            </div>

            {/* Примеры */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Практические примеры
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>• Площадь комнаты: прямоугольник</p>
                <p>• Площадь круглого стола: круг</p>
                <p>• Объем коробки: куб или прямоугольный параллелепипед</p>
                <p>• Объем мяча: сфера</p>
                <p>• Объем банки: цилиндр</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}