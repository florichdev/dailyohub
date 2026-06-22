import React, { useState, useEffect } from 'react'
import { ArrowLeft, Search, Copy, Check, Calculator, BookOpen, Star, Filter } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface MathFormula {
  id: string
  name: string
  formula: string
  latex: string
  category: string
  description: string
  variables: { symbol: string; meaning: string }[]
  example?: string
  difficulty: 'basic' | 'intermediate' | 'advanced'
  tags: string[]
}

const mathFormulas: MathFormula[] = [
  // Алгебра
  {
    id: 'quadratic',
    name: 'Квадратное уравнение',
    formula: 'ax² + bx + c = 0',
    latex: 'ax^2 + bx + c = 0',
    category: 'algebra',
    description: 'Общий вид квадратного уравнения',
    variables: [
      { symbol: 'a, b, c', meaning: 'коэффициенты (a ≠ 0)' },
      { symbol: 'x', meaning: 'неизвестная переменная' }
    ],
    example: '2x² - 5x + 3 = 0',
    difficulty: 'basic',
    tags: ['уравнения', 'квадратичная функция']
  },
  {
    id: 'quadratic_discriminant',
    name: 'Дискриминант',
    formula: 'D = b² - 4ac',
    latex: 'D = b^2 - 4ac',
    category: 'algebra',
    description: 'Дискриминант квадратного уравнения',
    variables: [
      { symbol: 'D', meaning: 'дискриминант' },
      { symbol: 'a, b, c', meaning: 'коэффициенты квадратного уравнения' }
    ],
    difficulty: 'basic',
    tags: ['дискриминант', 'квадратное уравнение']
  },
  {
    id: 'quadratic_roots',
    name: 'Корни квадратного уравнения',
    formula: 'x₁,₂ = (-b ± √D) / 2a',
    latex: 'x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}',
    category: 'algebra',
    description: 'Формула для нахождения корней квадратного уравнения',
    variables: [
      { symbol: 'x₁, x₂', meaning: 'корни уравнения' },
      { symbol: 'D', meaning: 'дискриминант' }
    ],
    difficulty: 'intermediate',
    tags: ['корни', 'квадратное уравнение']
  },
  // Геометрия
  {
    id: 'circle_area',
    name: 'Площадь круга',
    formula: 'S = πr²',
    latex: 'S = \\pi r^2',
    category: 'geometry',
    description: 'Площадь круга через радиус',
    variables: [
      { symbol: 'S', meaning: 'площадь' },
      { symbol: 'r', meaning: 'радиус' },
      { symbol: 'π', meaning: 'число пи (≈3.14159)' }
    ],
    example: 'r = 5, S = π × 5² = 25π ≈ 78.54',
    difficulty: 'basic',
    tags: ['площадь', 'круг', 'геометрия']
  },
  {
    id: 'triangle_area',
    name: 'Площадь треугольника',
    formula: 'S = ½ah',
    latex: 'S = \\frac{1}{2}ah',
    category: 'geometry',
    description: 'Площадь треугольника через основание и высоту',
    variables: [
      { symbol: 'S', meaning: 'площадь' },
      { symbol: 'a', meaning: 'основание' },
      { symbol: 'h', meaning: 'высота' }
    ],
    example: 'a = 6, h = 4, S = ½ × 6 × 4 = 12',
    difficulty: 'basic',
    tags: ['площадь', 'треугольник']
  },
  {
    id: 'pythagorean',
    name: 'Теорема Пифагора',
    formula: 'c² = a² + b²',
    latex: 'c^2 = a^2 + b^2',
    category: 'geometry',
    description: 'Соотношение между сторонами прямоугольного треугольника',
    variables: [
      { symbol: 'c', meaning: 'гипотенуза' },
      { symbol: 'a, b', meaning: 'катеты' }
    ],
    example: 'a = 3, b = 4, c = √(3² + 4²) = 5',
    difficulty: 'basic',
    tags: ['теорема Пифагора', 'прямоугольный треугольник']
  },
  {
    id: 'sphere_volume',
    name: 'Объем шара',
    formula: 'V = (4/3)πr³',
    latex: 'V = \\frac{4}{3}\\pi r^3',
    category: 'geometry',
    description: 'Объем шара через радиус',
    variables: [
      { symbol: 'V', meaning: 'объем' },
      { symbol: 'r', meaning: 'радиус' }
    ],
    difficulty: 'intermediate',
    tags: ['объем', 'шар', 'стереометрия']
  },

  // Тригонометрия
  {
    id: 'sin_cos_tan',
    name: 'Основные тригонометрические функции',
    formula: 'sin α = a/c, cos α = b/c, tg α = a/b',
    latex: '\\sin \\alpha = \\frac{a}{c}, \\cos \\alpha = \\frac{b}{c}, \\tan \\alpha = \\frac{a}{b}',
    category: 'trigonometry',
    description: 'Определения синуса, косинуса и тангенса в прямоугольном треугольнике',
    variables: [
      { symbol: 'α', meaning: 'угол' },
      { symbol: 'a', meaning: 'противолежащий катет' },
      { symbol: 'b', meaning: 'прилежащий катет' },
      { symbol: 'c', meaning: 'гипотенуза' }
    ],
    difficulty: 'basic',
    tags: ['синус', 'косинус', 'тангенс']
  },
  {
    id: 'sin_cos_identity',
    name: 'Основное тригонометрическое тождество',
    formula: 'sin²α + cos²α = 1',
    latex: '\\sin^2 \\alpha + \\cos^2 \\alpha = 1',
    category: 'trigonometry',
    description: 'Основное тригонометрическое тождество',
    variables: [
      { symbol: 'α', meaning: 'угол' }
    ],
    difficulty: 'intermediate',
    tags: ['тождество', 'синус', 'косинус']
  },

  // Математический анализ
  {
    id: 'derivative_power',
    name: 'Производная степенной функции',
    formula: '(xⁿ)\' = n·xⁿ⁻¹',
    latex: '(x^n)\' = n \\cdot x^{n-1}',
    category: 'calculus',
    description: 'Производная степенной функции',
    variables: [
      { symbol: 'n', meaning: 'показатель степени' },
      { symbol: 'x', meaning: 'переменная' }
    ],
    example: '(x³)\' = 3x²',
    difficulty: 'intermediate',
    tags: ['производная', 'степенная функция']
  },
  {
    id: 'integral_power',
    name: 'Интеграл степенной функции',
    formula: '∫xⁿdx = xⁿ⁺¹/(n+1) + C',
    latex: '\\int x^n dx = \\frac{x^{n+1}}{n+1} + C',
    category: 'calculus',
    description: 'Неопределенный интеграл степенной функции',
    variables: [
      { symbol: 'n', meaning: 'показатель степени (n ≠ -1)' },
      { symbol: 'C', meaning: 'константа интегрирования' }
    ],
    difficulty: 'advanced',
    tags: ['интеграл', 'степенная функция']
  }
]
const categories = {
  algebra: { name: 'Алгебра', icon: '🔢', color: 'blue' },
  geometry: { name: 'Геометрия', icon: '📐', color: 'green' },
  trigonometry: { name: 'Тригонометрия', icon: '📊', color: 'purple' },
  calculus: { name: 'Математический анализ', icon: '∫', color: 'red' },
  statistics: { name: 'Статистика', icon: '📈', color: 'yellow' },
  combinatorics: { name: 'Комбинаторика', icon: '🎲', color: 'pink' }
}

const difficultyColors = {
  basic: 'text-green-600 bg-green-100',
  intermediate: 'text-yellow-600 bg-yellow-100',
  advanced: 'text-red-600 bg-red-100'
}

const difficultyLabels = {
  basic: 'Базовый',
  intermediate: 'Средний',
  advanced: 'Продвинутый'
}

export default function MathFormulas() {
  const { theme } = useThemeStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState('all')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])

  // Загрузка избранного из localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('math-formulas-favorites')
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
  }, [])

  // Сохранение избранного в localStorage
  useEffect(() => {
    localStorage.setItem('math-formulas-favorites', JSON.stringify(favorites))
  }, [favorites])

  const filteredFormulas = mathFormulas.filter(formula => {
    const matchesSearch = formula.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         formula.formula.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         formula.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         formula.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesCategory = selectedCategory === 'all' || formula.category === selectedCategory
    const matchesDifficulty = selectedDifficulty === 'all' || formula.difficulty === selectedDifficulty
    const matchesFavorites = !showFavoritesOnly || favorites.includes(formula.id)
    
    return matchesSearch && matchesCategory && matchesDifficulty && matchesFavorites
  })

  const copyFormula = (formula: string, id: string) => {
    navigator.clipboard.writeText(formula)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) 
        ? prev.filter(fav => fav !== id)
        : [...prev, id]
    )
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/education" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-blue-400 hover:bg-gray-800'
              : 'text-blue-600 hover:bg-blue-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к образованию
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Математические формулы
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Справочник математических формул с примерами и объяснениями
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="math-formulas"
              toolName="Математические формулы"
              category="education"
            />
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {mathFormulas.length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Всего формул
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
              {Object.keys(categories).length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Разделов
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`}>
              {favorites.length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              В избранном
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
              {filteredFormulas.length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Найдено
            </div>
          </div>
        </div>

        {/* Фильтры и поиск */}
        <div className={`p-6 rounded-2xl shadow-lg mb-8 ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  placeholder="Поиск формул..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`px-4 py-3 rounded-lg border transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
            >
              <option value="all">Все разделы</option>
              {Object.entries(categories).map(([key, cat]) => (
                <option key={key} value={key}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className={`px-4 py-3 rounded-lg border transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
            >
              <option value="all">Все уровни</option>
              {Object.entries(difficultyLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            
            <button
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                showFavoritesOnly
                  ? 'bg-yellow-600 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Star className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
              Избранное
            </button>
          </div>
        </div>
        {/* Список формул */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredFormulas.length === 0 ? (
            <div className={`col-span-full text-center py-12 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            } rounded-2xl shadow-lg`}>
              <BookOpen className={`w-16 h-16 mx-auto mb-4 ${
                theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
              }`} />
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Формулы не найдены
              </p>
            </div>
          ) : (
            filteredFormulas.map(formula => {
              const category = categories[formula.category as keyof typeof categories]
              const isFavorite = favorites.includes(formula.id)
              
              return (
                <div key={formula.id} className={`p-6 rounded-2xl shadow-lg border transition-all hover:shadow-xl ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{category.icon}</span>
                      <div>
                        <h3 className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {formula.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {category.name}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            theme === 'dark' 
                              ? difficultyColors[formula.difficulty].replace('bg-', 'bg-opacity-20 bg-').replace('text-', 'text-')
                              : difficultyColors[formula.difficulty]
                          }`}>
                            {difficultyLabels[formula.difficulty]}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => toggleFavorite(formula.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        isFavorite
                          ? 'text-yellow-500 hover:bg-yellow-50'
                          : theme === 'dark'
                            ? 'text-gray-400 hover:bg-gray-700'
                            : 'text-gray-400 hover:bg-gray-100'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  
                  {/* Формула */}
                  <div className={`p-4 rounded-lg mb-4 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-xl font-mono font-bold ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        {formula.formula}
                      </span>
                      <button
                        onClick={() => copyFormula(formula.formula, formula.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark' ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
                        }`}
                      >
                        {copiedId === formula.id ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                        )}
                      </button>
                    </div>
                  </div>
                  
                  {/* Описание */}
                  <p className={`mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {formula.description}
                  </p>
                  
                  {/* Переменные */}
                  <div className="mb-4">
                    <h4 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Обозначения:
                    </h4>
                    <div className="space-y-1">
                      {formula.variables.map((variable, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <span className={`font-mono font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                            {variable.symbol}
                          </span>
                          <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            — {variable.meaning}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Пример */}
                  {formula.example && (
                    <div className={`p-3 rounded-lg ${
                      theme === 'dark' ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200'
                    }`}>
                      <h4 className={`text-sm font-semibold mb-1 ${
                        theme === 'dark' ? 'text-green-300' : 'text-green-700'
                      }`}>
                        Пример:
                      </h4>
                      <p className={`text-sm font-mono ${
                        theme === 'dark' ? 'text-green-400' : 'text-green-800'
                      }`}>
                        {formula.example}
                      </p>
                    </div>
                  )}
                  
                  {/* Теги */}
                  {formula.tags.length > 0 && (
                    <div className="mt-4">
                      <div className="flex flex-wrap gap-1">
                        {formula.tags.map((tag, index) => (
                          <span key={index} className={`px-2 py-1 rounded text-xs ${
                            theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                          }`}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}