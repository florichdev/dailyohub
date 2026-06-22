import React, { useState, useEffect } from 'react'
import { ArrowLeft, Search, Copy, Check, BookOpen, Atom, Filter, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface ChemicalCompound {
  id: string
  name: string
  formula: string
  category: string
  description: string
  molarMass: number
  state: 'solid' | 'liquid' | 'gas' | 'aqueous'
  commonName?: string
  uses: string[]
  hazards?: string[]
  isFavorite?: boolean
}

const chemicalCompounds: ChemicalCompound[] = [
  // Неорганические кислоты
  { id: 'hcl', name: 'Соляная кислота', formula: 'HCl', category: 'acids', description: 'Сильная одноосновная кислота', molarMass: 36.46, state: 'aqueous', uses: ['Очистка металлов', 'Производство хлоридов'], hazards: ['Коррозионная'] },
  { id: 'h2so4', name: 'Серная кислота', formula: 'H₂SO₄', category: 'acids', description: 'Сильная двухосновная кислота', molarMass: 98.08, state: 'liquid', uses: ['Производство удобрений', 'Нефтепереработка'], hazards: ['Коррозионная', 'Окислитель'] },
  { id: 'hno3', name: 'Азотная кислота', formula: 'HNO₃', category: 'acids', description: 'Сильная одноосновная кислота', molarMass: 63.01, state: 'liquid', uses: ['Производство взрывчатых веществ', 'Удобрения'], hazards: ['Коррозионная', 'Окислитель'] },
  { id: 'h3po4', name: 'Ортофосфорная кислота', formula: 'H₃PO₄', category: 'acids', description: 'Средняя трехосновная кислота', molarMass: 97.99, state: 'solid', uses: ['Производство удобрений', 'Пищевая промышленность'] },
  { id: 'ch3cooh', name: 'Уксусная кислота', formula: 'CH₃COOH', category: 'acids', description: 'Слабая органическая кислота', molarMass: 60.05, state: 'liquid', commonName: 'Уксус', uses: ['Пищевая промышленность', 'Растворитель'] },

  // Основания
  { id: 'naoh', name: 'Гидроксид натрия', formula: 'NaOH', category: 'bases', description: 'Сильное основание', molarMass: 40.00, state: 'solid', commonName: 'Каустическая сода', uses: ['Производство мыла', 'Очистка нефти'], hazards: ['Коррозионная'] },
  { id: 'koh', name: 'Гидроксид калия', formula: 'KOH', category: 'bases', description: 'Сильное основание', molarMass: 56.11, state: 'solid', commonName: 'Едкое кали', uses: ['Производство мыла', 'Электролит в батареях'], hazards: ['Коррозионная'] },
  { id: 'caoh2', name: 'Гидроксид кальция', formula: 'Ca(OH)₂', category: 'bases', description: 'Среднее основание', molarMass: 74.09, state: 'solid', commonName: 'Гашеная известь', uses: ['Строительство', 'Очистка воды'] },
  { id: 'nh3', name: 'Аммиак', formula: 'NH₃', category: 'bases', description: 'Слабое основание', molarMass: 17.03, state: 'gas', uses: ['Производство удобрений', 'Хладагент'], hazards: ['Токсичный'] },

  // Соли
  { id: 'nacl', name: 'Хлорид натрия', formula: 'NaCl', category: 'salts', description: 'Поваренная соль', molarMass: 58.44, state: 'solid', commonName: 'Соль', uses: ['Пищевая промышленность', 'Консервант'] },
  { id: 'caco3', name: 'Карбонат кальция', formula: 'CaCO₃', category: 'salts', description: 'Соль угольной кислоты', molarMass: 100.09, state: 'solid', commonName: 'Мел, известняк', uses: ['Строительство', 'Производство бумаги'] },
  { id: 'na2co3', name: 'Карбонат натрия', formula: 'Na₂CO₃', category: 'salts', description: 'Соль угольной кислоты', molarMass: 105.99, state: 'solid', commonName: 'Сода', uses: ['Производство стекла', 'Моющие средства'] },
  { id: 'nahco3', name: 'Гидрокарбонат натрия', formula: 'NaHCO₃', category: 'salts', description: 'Кислая соль угольной кислоты', molarMass: 84.01, state: 'solid', commonName: 'Пищевая сода', uses: ['Пищевая промышленность', 'Медицина'] },
  { id: 'caso4', name: 'Сульфат кальция', formula: 'CaSO₄', category: 'salts', description: 'Соль серной кислоты', molarMass: 136.14, state: 'solid', commonName: 'Гипс', uses: ['Строительство', 'Медицина'] },

  // Оксиды
  { id: 'h2o', name: 'Оксид водорода', formula: 'H₂O', category: 'oxides', description: 'Амфотерный оксид', molarMass: 18.02, state: 'liquid', commonName: 'Вода', uses: ['Растворитель', 'Жизнедеятельность'] },
  { id: 'co2', name: 'Оксид углерода (IV)', formula: 'CO₂', category: 'oxides', description: 'Кислотный оксид', molarMass: 44.01, state: 'gas', commonName: 'Углекислый газ', uses: ['Пищевая промышленность', 'Огнетушители'] },
  { id: 'co', name: 'Оксид углерода (II)', formula: 'CO', category: 'oxides', description: 'Несолеобразующий оксид', molarMass: 28.01, state: 'gas', commonName: 'Угарный газ', uses: ['Металлургия'], hazards: ['Токсичный'] },
  { id: 'so2', name: 'Оксид серы (IV)', formula: 'SO₂', category: 'oxides', description: 'Кислотный оксид', molarMass: 64.06, state: 'gas', commonName: 'Сернистый газ', uses: ['Производство серной кислоты'], hazards: ['Токсичный'] },
  { id: 'cao', name: 'Оксид кальция', formula: 'CaO', category: 'oxides', description: 'Основный оксид', molarMass: 56.08, state: 'solid', commonName: 'Негашеная известь', uses: ['Строительство', 'Металлургия'] },

  // Органические соединения
  { id: 'ch4', name: 'Метан', formula: 'CH₄', category: 'organic', description: 'Простейший алкан', molarMass: 16.04, state: 'gas', uses: ['Топливо', 'Сырье для химической промышленности'] },
  { id: 'c2h6', name: 'Этан', formula: 'C₂H₆', category: 'organic', description: 'Алкан', molarMass: 30.07, state: 'gas', uses: ['Топливо', 'Производство этилена'] },
  { id: 'c2h4', name: 'Этилен', formula: 'C₂H₄', category: 'organic', description: 'Простейший алкен', molarMass: 28.05, state: 'gas', uses: ['Производство полиэтилена', 'Созревание плодов'] },
  { id: 'c2h2', name: 'Ацетилен', formula: 'C₂H₂', category: 'organic', description: 'Простейший алкин', molarMass: 26.04, state: 'gas', uses: ['Сварка', 'Освещение'] },
  { id: 'c6h6', name: 'Бензол', formula: 'C₆H₆', category: 'organic', description: 'Ароматический углеводород', molarMass: 78.11, state: 'liquid', uses: ['Растворитель', 'Производство пластмасс'], hazards: ['Канцероген'] },
  { id: 'c2h5oh', name: 'Этанол', formula: 'C₂H₅OH', category: 'organic', description: 'Одноатомный спирт', molarMass: 46.07, state: 'liquid', commonName: 'Этиловый спирт', uses: ['Растворитель', 'Топливо', 'Напитки'] },
  { id: 'ch2o', name: 'Формальдегид', formula: 'CH₂O', category: 'organic', description: 'Простейший альдегид', molarMass: 30.03, state: 'gas', uses: ['Производство пластмасс', 'Консервант'], hazards: ['Канцероген'] },
  { id: 'c3h6o', name: 'Ацетон', formula: 'C₃H₆O', category: 'organic', description: 'Простейший кетон', molarMass: 58.08, state: 'liquid', uses: ['Растворитель', 'Производство пластмасс'] },

  // Комплексные соединения
  { id: 'fecl3', name: 'Хлорид железа (III)', formula: 'FeCl₃', category: 'complex', description: 'Соль железа', molarMass: 162.20, state: 'solid', uses: ['Очистка воды', 'Травление печатных плат'], hazards: ['Коррозионная'] },
  { id: 'cuso4', name: 'Сульфат меди (II)', formula: 'CuSO₄', category: 'complex', description: 'Соль меди', molarMass: 159.61, state: 'solid', commonName: 'Медный купорос', uses: ['Фунгицид', 'Электролиз'], hazards: ['Токсичная'] },
  { id: 'agno3', name: 'Нитрат серебра', formula: 'AgNO₃', category: 'complex', description: 'Соль серебра', molarMass: 169.87, state: 'solid', uses: ['Фотография', 'Медицина'], hazards: ['Окислитель'] },
  { id: 'kmno4', name: 'Перманганат калия', formula: 'KMnO₄', category: 'complex', description: 'Соль марганца', molarMass: 158.03, state: 'solid', commonName: 'Марганцовка', uses: ['Дезинфекция', 'Окислитель'], hazards: ['Окислитель'] }
]

const categories = {
  acids: { name: 'Кислоты', icon: '🧪', color: 'red' },
  bases: { name: 'Основания', icon: '🔵', color: 'blue' },
  salts: { name: 'Соли', icon: '🧂', color: 'yellow' },
  oxides: { name: 'Оксиды', icon: '💨', color: 'gray' },
  organic: { name: 'Органические', icon: '🌿', color: 'green' },
  complex: { name: 'Комплексные', icon: '⚛️', color: 'purple' }
}

const stateIcons = {
  solid: '🧊',
  liquid: '💧',
  gas: '💨',
  aqueous: '🌊'
}

const stateNames = {
  solid: 'Твердое',
  liquid: 'Жидкое',
  gas: 'Газообразное',
  aqueous: 'Раствор'
}

export default function ChemistryFormulas() {
  const { theme } = useThemeStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedState, setSelectedState] = useState('all')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])
  const [compounds] = useState(chemicalCompounds)

  // Загрузка избранного из localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('chemistry-favorites')
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
  }, [])

  // Сохранение избранного в localStorage
  useEffect(() => {
    localStorage.setItem('chemistry-favorites', JSON.stringify(favorites))
  }, [favorites])

  const filteredCompounds = compounds.filter(compound => {
    const matchesSearch = compound.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         compound.formula.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         compound.commonName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         compound.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || compound.category === selectedCategory
    const matchesState = selectedState === 'all' || compound.state === selectedState
    const matchesFavorites = !showFavoritesOnly || favorites.includes(compound.id)
    
    return matchesSearch && matchesCategory && matchesState && matchesFavorites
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

  const getCompoundsByCategory = () => {
    const grouped: { [key: string]: typeof compounds } = {}
    Object.keys(categories).forEach(cat => {
      grouped[cat] = compounds.filter(c => c.category === cat)
    })
    return grouped
  }

  const groupedCompounds = getCompoundsByCategory()

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-purple-50 via-white to-blue-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/education" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-purple-400 hover:bg-gray-800'
              : 'text-purple-600 hover:bg-purple-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к образованию
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Химические формулы
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Справочник химических соединений с формулами и свойствами
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="chemistry-formulas"
              toolName="Химические формулы"
              category="education"
            />
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
              {compounds.length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Всего соединений
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {Object.keys(categories).length}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Категорий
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
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
              {filteredCompounds.length}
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
                  placeholder="Поиск по названию, формуле или описанию..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                />
              </div>
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`px-4 py-3 rounded-lg border transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
              } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
            >
              <option value="all">Все категории</option>
              {Object.entries(categories).map(([key, cat]) => (
                <option key={key} value={key}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className={`px-4 py-3 rounded-lg border transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500'
              } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
            >
              <option value="all">Все состояния</option>
              {Object.entries(stateNames).map(([key, name]) => (
                <option key={key} value={key}>
                  {stateIcons[key as keyof typeof stateIcons]} {name}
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

        {/* Список соединений */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompounds.length === 0 ? (
            <div className={`col-span-full text-center py-12 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            } rounded-2xl shadow-lg`}>
              <BookOpen className={`w-16 h-16 mx-auto mb-4 ${
                theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
              }`} />
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Соединения не найдены
              </p>
              <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                Попробуйте изменить параметры поиска
              </p>
            </div>
          ) : (
            filteredCompounds.map(compound => {
              const category = categories[compound.category as keyof typeof categories]
              const isFavorite = favorites.includes(compound.id)
              
              return (
                <div key={compound.id} className={`p-6 rounded-2xl shadow-lg border transition-all hover:shadow-xl ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{category.icon}</span>
                      <div>
                        <h3 className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {compound.name}
                        </h3>
                        {compound.commonName && (
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            ({compound.commonName})
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => toggleFavorite(compound.id)}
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
                      <span className={`text-2xl font-mono font-bold ${
                        theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {compound.formula}
                      </span>
                      <button
                        onClick={() => copyFormula(compound.formula, compound.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark' ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
                        }`}
                      >
                        {copiedId === compound.id ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                        )}
                      </button>
                    </div>
                  </div>
                  
                  {/* Описание */}
                  <p className={`mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {compound.description}
                  </p>
                  
                  {/* Свойства */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Молярная масса:
                      </span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {compound.molarMass} г/моль
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Агрегатное состояние:
                      </span>
                      <span className={`font-semibold flex items-center gap-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {stateIcons[compound.state]} {stateNames[compound.state]}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Категория:
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {category.name}
                      </span>
                    </div>
                  </div>
                  
                  {/* Применение */}
                  {compound.uses.length > 0 && (
                    <div className="mt-4">
                      <h4 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Применение:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {compound.uses.slice(0, 3).map((use, index) => (
                          <span key={index} className={`px-2 py-1 rounded text-xs ${
                            theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {use}
                          </span>
                        ))}
                        {compound.uses.length > 3 && (
                          <span className={`px-2 py-1 rounded text-xs ${
                            theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-600'
                          }`}>
                            +{compound.uses.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Опасности */}
                  {compound.hazards && compound.hazards.length > 0 && (
                    <div className="mt-4">
                      <h4 className={`text-sm font-semibold mb-2 text-red-500`}>
                        Опасности:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {compound.hazards.map((hazard, index) => (
                          <span key={index} className="px-2 py-1 rounded text-xs bg-red-100 text-red-700">
                            ⚠️ {hazard}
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