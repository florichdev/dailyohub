import React, { useState, useEffect } from 'react'
import { ArrowLeft, Search, Copy, Check, Zap, BookOpen, Star, Filter, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface PhysicsFormula {
  id: string
  name: string
  formula: string
  category: string
  description: string
  variables: { symbol: string; meaning: string; unit: string }[]
  constants?: { symbol: string; value: string; meaning: string }[]
  example?: string
  applications: string[]
  difficulty: 'basic' | 'intermediate' | 'advanced'
}

const physicsFormulas: PhysicsFormula[] = [
  // Механика
  {
    id: 'newton_second',
    name: 'Второй закон Ньютона',
    formula: 'F = ma',
    category: 'mechanics',
    description: 'Сила равна произведению массы на ускорение',
    variables: [
      { symbol: 'F', meaning: 'сила', unit: 'Н (ньютон)' },
      { symbol: 'm', meaning: 'масса', unit: 'кг' },
      { symbol: 'a', meaning: 'ускорение', unit: 'м/с²' }
    ],
    example: 'm = 2 кг, a = 5 м/с², F = 2 × 5 = 10 Н',
    applications: ['Динамика тел', 'Расчет силы', 'Механика'],
    difficulty: 'basic'
  },
  {
    id: 'kinetic_energy',
    name: 'Кинетическая энергия',
    formula: 'Ek = ½mv²',
    category: 'mechanics',
    description: 'Энергия движущегося тела',
    variables: [
      { symbol: 'Ek', meaning: 'кинетическая энергия', unit: 'Дж (джоуль)' },
      { symbol: 'm', meaning: 'масса', unit: 'кг' },
      { symbol: 'v', meaning: 'скорость', unit: 'м/с' }
    ],
    applications: ['Энергетика', 'Механика', 'Транспорт'],
    difficulty: 'basic'
  },
  {
    id: 'potential_energy',
    name: 'Потенциальная энергия',
    formula: 'Ep = mgh',
    category: 'mechanics',
    description: 'Энергия тела в гравитационном поле',
    variables: [
      { symbol: 'Ep', meaning: 'потенциальная энергия', unit: 'Дж' },
      { symbol: 'm', meaning: 'масса', unit: 'кг' },
      { symbol: 'g', meaning: 'ускорение свободного падения', unit: 'м/с²' },
      { symbol: 'h', meaning: 'высота', unit: 'м' }
    ],
    constants: [
      { symbol: 'g', value: '9.81 м/с²', meaning: 'ускорение свободного падения на Земле' }
    ],
    applications: ['Гравитация', 'Энергетика', 'Строительство'],
    difficulty: 'basic'
  },
  // Термодинамика
  {
    id: 'ideal_gas',
    name: 'Уравнение состояния идеального газа',
    formula: 'PV = nRT',
    category: 'thermodynamics',
    description: 'Связь между давлением, объемом, количеством вещества и температурой',
    variables: [
      { symbol: 'P', meaning: 'давление', unit: 'Па (паскаль)' },
      { symbol: 'V', meaning: 'объем', unit: 'м³' },
      { symbol: 'n', meaning: 'количество вещества', unit: 'моль' },
      { symbol: 'R', meaning: 'универсальная газовая постоянная', unit: 'Дж/(моль·К)' },
      { symbol: 'T', meaning: 'абсолютная температура', unit: 'К (кельвин)' }
    ],
    constants: [
      { symbol: 'R', value: '8.314 Дж/(моль·К)', meaning: 'универсальная газовая постоянная' }
    ],
    applications: ['Газовые процессы', 'Химия', 'Метеорология'],
    difficulty: 'intermediate'
  },
  {
    id: 'heat_capacity',
    name: 'Количество теплоты',
    formula: 'Q = mcΔT',
    category: 'thermodynamics',
    description: 'Теплота, необходимая для изменения температуры тела',
    variables: [
      { symbol: 'Q', meaning: 'количество теплоты', unit: 'Дж' },
      { symbol: 'm', meaning: 'масса', unit: 'кг' },
      { symbol: 'c', meaning: 'удельная теплоемкость', unit: 'Дж/(кг·К)' },
      { symbol: 'ΔT', meaning: 'изменение температуры', unit: 'К или °C' }
    ],
    applications: ['Нагревание', 'Охлаждение', 'Теплотехника'],
    difficulty: 'basic'
  },

  // Электричество
  {
    id: 'ohm_law',
    name: 'Закон Ома',
    formula: 'U = IR',
    category: 'electricity',
    description: 'Связь между напряжением, силой тока и сопротивлением',
    variables: [
      { symbol: 'U', meaning: 'напряжение', unit: 'В (вольт)' },
      { symbol: 'I', meaning: 'сила тока', unit: 'А (ампер)' },
      { symbol: 'R', meaning: 'сопротивление', unit: 'Ом' }
    ],
    example: 'R = 10 Ом, I = 2 А, U = 10 × 2 = 20 В',
    applications: ['Электрические цепи', 'Электроника', 'Энергетика'],
    difficulty: 'basic'
  },
  {
    id: 'electric_power',
    name: 'Электрическая мощность',
    formula: 'P = UI = I²R = U²/R',
    category: 'electricity',
    description: 'Мощность, выделяемая в электрической цепи',
    variables: [
      { symbol: 'P', meaning: 'мощность', unit: 'Вт (ватт)' },
      { symbol: 'U', meaning: 'напряжение', unit: 'В' },
      { symbol: 'I', meaning: 'сила тока', unit: 'А' },
      { symbol: 'R', meaning: 'сопротивление', unit: 'Ом' }
    ],
    applications: ['Электроприборы', 'Энергопотребление', 'Нагревательные элементы'],
    difficulty: 'intermediate'
  },

  // Оптика
  {
    id: 'snell_law',
    name: 'Закон преломления (Снеллиуса)',
    formula: 'n₁sin(α₁) = n₂sin(α₂)',
    category: 'optics',
    description: 'Закон преломления света на границе двух сред',
    variables: [
      { symbol: 'n₁, n₂', meaning: 'показатели преломления сред', unit: 'безразмерная' },
      { symbol: 'α₁, α₂', meaning: 'углы падения и преломления', unit: 'радиан или градус' }
    ],
    applications: ['Оптические приборы', 'Линзы', 'Призмы'],
    difficulty: 'intermediate'
  },
  {
    id: 'lens_formula',
    name: 'Формула тонкой линзы',
    formula: '1/F = 1/d + 1/f',
    category: 'optics',
    description: 'Связь между фокусным расстоянием и расстояниями до предмета и изображения',
    variables: [
      { symbol: 'F', meaning: 'фокусное расстояние', unit: 'м' },
      { symbol: 'd', meaning: 'расстояние до предмета', unit: 'м' },
      { symbol: 'f', meaning: 'расстояние до изображения', unit: 'м' }
    ],
    applications: ['Фотография', 'Микроскопы', 'Телескопы'],
    difficulty: 'intermediate'
  },

  // Квантовая физика
  {
    id: 'planck_energy',
    name: 'Энергия фотона',
    formula: 'E = hν = hc/λ',
    category: 'quantum',
    description: 'Энергия кванта электромагнитного излучения',
    variables: [
      { symbol: 'E', meaning: 'энергия фотона', unit: 'Дж' },
      { symbol: 'h', meaning: 'постоянная Планка', unit: 'Дж·с' },
      { symbol: 'ν', meaning: 'частота', unit: 'Гц' },
      { symbol: 'c', meaning: 'скорость света', unit: 'м/с' },
      { symbol: 'λ', meaning: 'длина волны', unit: 'м' }
    ],
    constants: [
      { symbol: 'h', value: '6.626 × 10⁻³⁴ Дж·с', meaning: 'постоянная Планка' },
      { symbol: 'c', value: '3 × 10⁸ м/с', meaning: 'скорость света в вакууме' }
    ],
    applications: ['Фотоэффект', 'Лазеры', 'Квантовая электроника'],
    difficulty: 'advanced'
  },
  {
    id: 'de_broglie',
    name: 'Длина волны де Бройля',
    formula: 'λ = h/p = h/(mv)',
    category: 'quantum',
    description: 'Длина волны, связанная с движущейся частицей',
    variables: [
      { symbol: 'λ', meaning: 'длина волны де Бройля', unit: 'м' },
      { symbol: 'h', meaning: 'постоянная Планка', unit: 'Дж·с' },
      { symbol: 'p', meaning: 'импульс частицы', unit: 'кг·м/с' },
      { symbol: 'm', meaning: 'масса частицы', unit: 'кг' },
      { symbol: 'v', meaning: 'скорость частицы', unit: 'м/с' }
    ],
    applications: ['Электронная микроскопия', 'Дифракция частиц', 'Квантовая механика'],
    difficulty: 'advanced'
  }
]

const categories = {
  mechanics: { name: 'Механика', icon: '⚙️', color: 'blue' },
  thermodynamics: { name: 'Термодинамика', icon: '🌡️', color: 'red' },
  electricity: { name: 'Электричество', icon: '⚡', color: 'yellow' },
  magnetism: { name: 'Магнетизм', icon: '🧲', color: 'purple' },
  optics: { name: 'Оптика', icon: '🔍', color: 'green' },
  quantum: { name: 'Квантовая физика', icon: '⚛️', color: 'indigo' },
  relativity: { name: 'Теория относительности', icon: '🌌', color: 'pink' }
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
export default function PhysicsFormulas() {
  const { theme } = useThemeStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState('all')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])
  const [showConstants, setShowConstants] = useState(false)

  // Загрузка избранного из localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('physics-formulas-favorites')
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
  }, [])

  // Сохранение избранного в localStorage
  useEffect(() => {
    localStorage.setItem('physics-formulas-favorites', JSON.stringify(favorites))
  }, [favorites])

  const filteredFormulas = physicsFormulas.filter(formula => {
    const matchesSearch = formula.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         formula.formula.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         formula.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         formula.applications.some(app => app.toLowerCase().includes(searchTerm.toLowerCase()))
    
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

  // Физические константы
  const physicsConstants = [
    { symbol: 'c', value: '2.998 × 10⁸ м/с', meaning: 'Скорость света в вакууме' },
    { symbol: 'h', value: '6.626 × 10⁻³⁴ Дж·с', meaning: 'Постоянная Планка' },
    { symbol: 'e', value: '1.602 × 10⁻¹⁹ Кл', meaning: 'Элементарный заряд' },
    { symbol: 'mₑ', value: '9.109 × 10⁻³¹ кг', meaning: 'Масса электрона' },
    { symbol: 'mₚ', value: '1.673 × 10⁻²⁷ кг', meaning: 'Масса протона' },
    { symbol: 'k', value: '1.381 × 10⁻²³ Дж/К', meaning: 'Постоянная Больцмана' },
    { symbol: 'R', value: '8.314 Дж/(моль·К)', meaning: 'Универсальная газовая постоянная' },
    { symbol: 'g', value: '9.807 м/с²', meaning: 'Ускорение свободного падения' }
  ]

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/education" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-indigo-400 hover:bg-gray-800'
              : 'text-indigo-600 hover:bg-indigo-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к образованию
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Физические формулы
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Справочник физических формул с константами и единицами измерения
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="physics-formulas"
              toolName="Физические формулы"
              category="education"
            />
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>
              {physicsFormulas.length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Формул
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
              {physicsConstants.length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Констант
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
              {favorites.length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Избранное
            </div>
          </div>
        </div>
        {/* Фильтры и поиск */}
        <div className={`p-6 rounded-2xl shadow-lg mb-8 ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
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
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
                />
              </div>
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`px-4 py-3 rounded-lg border transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
              } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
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
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-500'
              } focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}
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
            
            <button
              onClick={() => setShowConstants(!showConstants)}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                showConstants
                  ? 'bg-indigo-600 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Info className="w-4 h-4" />
              Константы
            </button>
          </div>
        </div>

        {/* Физические константы */}
        {showConstants && (
          <div className={`p-6 rounded-2xl shadow-lg mb-8 ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <Filter className="w-6 h-6" />
              Физические константы
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {physicsConstants.map((constant, index) => (
                <div key={index} className={`p-4 rounded-lg ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`font-mono font-bold text-lg ${
                      theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                    }`}>
                      {constant.symbol}
                    </span>
                    <button
                      onClick={() => copyFormula(constant.value, `const-${index}`)}
                      className={`p-1 rounded transition-colors ${
                        theme === 'dark' ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
                      }`}
                    >
                      {copiedId === `const-${index}` ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                      )}
                    </button>
                  </div>
                  <p className={`font-mono text-sm mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {constant.value}
                  </p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {constant.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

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
                        theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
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
                          <span className={`font-mono font-bold ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>
                            {variable.symbol}
                          </span>
                          <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            — {variable.meaning} [{variable.unit}]
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Константы */}
                  {formula.constants && formula.constants.length > 0 && (
                    <div className="mb-4">
                      <h4 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-700'}`}>
                        Константы:
                      </h4>
                      <div className="space-y-1">
                        {formula.constants.map((constant, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <span className={`font-mono font-bold ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`}>
                              {constant.symbol}
                            </span>
                            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                              = {constant.value} — {constant.meaning}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Пример */}
                  {formula.example && (
                    <div className={`p-3 rounded-lg mb-4 ${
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
                  
                  {/* Применение */}
                  {formula.applications.length > 0 && (
                    <div>
                      <h4 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Применение:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {formula.applications.map((app, index) => (
                          <span key={index} className={`px-2 py-1 rounded text-xs ${
                            theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {app}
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