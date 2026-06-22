import { useState } from 'react';
import { ArrowLeft, Search, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface CSSProperty {
  property: string;
  description: string;
  category: string;
  example: string;
  values: string;
}

const cssProperties: CSSProperty[] = [
  // Цвета и фон
  { property: 'color', description: 'Цвет текста', category: 'Цвета', example: 'color: #333;', values: 'цвет | transparent' },
  { property: 'background', description: 'Фон элемента', category: 'Цвета', example: 'background: #fff;', values: 'цвет | изображение | градиент' },
  { property: 'background-color', description: 'Цвет фона', category: 'Цвета', example: 'background-color: blue;', values: 'цвет | transparent' },
  { property: 'opacity', description: 'Прозрачность', category: 'Цвета', example: 'opacity: 0.5;', values: '0-1' },
  
  // Текст
  { property: 'font-size', description: 'Размер шрифта', category: 'Текст', example: 'font-size: 16px;', values: 'px | em | rem | %' },
  { property: 'font-family', description: 'Семейство шрифтов', category: 'Текст', example: 'font-family: Arial;', values: 'название шрифта' },
  { property: 'font-weight', description: 'Жирность шрифта', category: 'Текст', example: 'font-weight: bold;', values: 'normal | bold | 100-900' },
  { property: 'text-align', description: 'Выравнивание текста', category: 'Текст', example: 'text-align: center;', values: 'left | center | right | justify' },
  { property: 'text-decoration', description: 'Оформление текста', category: 'Текст', example: 'text-decoration: underline;', values: 'none | underline | line-through' },
  { property: 'line-height', description: 'Высота строки', category: 'Текст', example: 'line-height: 1.5;', values: 'число | px | em' },
  { property: 'letter-spacing', description: 'Межбуквенный интервал', category: 'Текст', example: 'letter-spacing: 2px;', values: 'px | em' },
  
  // Размеры
  { property: 'width', description: 'Ширина элемента', category: 'Размеры', example: 'width: 100px;', values: 'px | % | auto | vw' },
  { property: 'height', description: 'Высота элемента', category: 'Размеры', example: 'height: 50px;', values: 'px | % | auto | vh' },
  { property: 'max-width', description: 'Максимальная ширина', category: 'Размеры', example: 'max-width: 1200px;', values: 'px | % | none' },
  { property: 'min-height', description: 'Минимальная высота', category: 'Размеры', example: 'min-height: 100vh;', values: 'px | % | vh' },
  
  // Отступы
  { property: 'margin', description: 'Внешние отступы', category: 'Отступы', example: 'margin: 10px;', values: 'px | em | auto' },
  { property: 'padding', description: 'Внутренние отступы', category: 'Отступы', example: 'padding: 20px;', values: 'px | em | %' },
  { property: 'margin-top', description: 'Верхний отступ', category: 'Отступы', example: 'margin-top: 15px;', values: 'px | em | auto' },
  { property: 'padding-left', description: 'Левый внутренний отступ', category: 'Отступы', example: 'padding-left: 10px;', values: 'px | em | %' },
  
  // Границы
  { property: 'border', description: 'Граница элемента', category: 'Границы', example: 'border: 1px solid #000;', values: 'толщина стиль цвет' },
  { property: 'border-radius', description: 'Скругление углов', category: 'Границы', example: 'border-radius: 10px;', values: 'px | % | em' },
  { property: 'border-color', description: 'Цвет границы', category: 'Границы', example: 'border-color: red;', values: 'цвет' },
  { property: 'box-shadow', description: 'Тень элемента', category: 'Границы', example: 'box-shadow: 0 2px 4px rgba(0,0,0,0.1);', values: 'x y blur spread color' },
  
  // Позиционирование
  { property: 'position', description: 'Тип позиционирования', category: 'Позиция', example: 'position: relative;', values: 'static | relative | absolute | fixed | sticky' },
  { property: 'top', description: 'Отступ сверху', category: 'Позиция', example: 'top: 10px;', values: 'px | % | auto' },
  { property: 'left', description: 'Отступ слева', category: 'Позиция', example: 'left: 20px;', values: 'px | % | auto' },
  { property: 'z-index', description: 'Порядок наложения', category: 'Позиция', example: 'z-index: 100;', values: 'число | auto' },
  
  // Flexbox
  { property: 'display', description: 'Тип отображения', category: 'Flexbox', example: 'display: flex;', values: 'block | inline | flex | grid | none' },
  { property: 'flex-direction', description: 'Направление flex', category: 'Flexbox', example: 'flex-direction: row;', values: 'row | column | row-reverse | column-reverse' },
  { property: 'justify-content', description: 'Выравнивание по главной оси', category: 'Flexbox', example: 'justify-content: center;', values: 'flex-start | center | space-between | space-around' },
  { property: 'align-items', description: 'Выравнивание по поперечной оси', category: 'Flexbox', example: 'align-items: center;', values: 'flex-start | center | flex-end | stretch' },
  { property: 'gap', description: 'Промежуток между элементами', category: 'Flexbox', example: 'gap: 20px;', values: 'px | em | rem' },
  
  // Grid
  { property: 'grid-template-columns', description: 'Колонки сетки', category: 'Grid', example: 'grid-template-columns: 1fr 1fr;', values: 'fr | px | auto | repeat()' },
  { property: 'grid-template-rows', description: 'Строки сетки', category: 'Grid', example: 'grid-template-rows: 100px auto;', values: 'fr | px | auto | repeat()' },
  { property: 'grid-gap', description: 'Промежутки в сетке', category: 'Grid', example: 'grid-gap: 10px;', values: 'px | em | rem' },
  
  // Анимация
  { property: 'transition', description: 'Плавный переход', category: 'Анимация', example: 'transition: all 0.3s ease;', values: 'свойство длительность функция' },
  { property: 'transform', description: 'Трансформация элемента', category: 'Анимация', example: 'transform: rotate(45deg);', values: 'rotate | scale | translate | skew' },
  { property: 'animation', description: 'Анимация', category: 'Анимация', example: 'animation: slide 1s ease;', values: 'название длительность функция' },
  
  // Прочее
  { property: 'cursor', description: 'Вид курсора', category: 'Прочее', example: 'cursor: pointer;', values: 'default | pointer | text | move' },
  { property: 'overflow', description: 'Переполнение', category: 'Прочее', example: 'overflow: hidden;', values: 'visible | hidden | scroll | auto' },
  { property: 'visibility', description: 'Видимость', category: 'Прочее', example: 'visibility: hidden;', values: 'visible | hidden | collapse' },
];

export default function CSSProperties() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(cssProperties.map(prop => prop.category)))];

  const filteredProperties = cssProperties.filter(prop => {
    const matchesSearch = prop.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         prop.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Все' || prop.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Link
          to="/programming"
          className={`inline-flex items-center gap-2 mb-6 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          Назад к программированию
        </Link>

        <div className={`rounded-2xl shadow-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <LanguageIcon language="css" className={`text-4xl ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                CSS свойства
              </h1>
            </div>
            <FavoriteButton
              toolId="css-properties"
              toolName="CSS Свойства"
              category="programming"
            />
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск свойства..."
                className={`w-full pl-10 pr-4 py-3 rounded-xl ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white placeholder-gray-400'
                    : 'bg-gray-100 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedCategory === category
                    ? theme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Properties Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {filteredProperties.map((prop, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <code className={`text-lg font-mono font-bold ${
                    theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                  }`}>
                    {prop.property}
                  </code>
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {prop.category}
                  </span>
                </div>
                <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  {prop.description}
                </p>
                <div className={`p-2 rounded mb-2 ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
                }`}>
                  <code className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
                    {prop.example}
                  </code>
                </div>
                <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Значения: {prop.values}
                </div>
              </div>
            ))}
          </div>

          {filteredProperties.length === 0 && (
            <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Свойства не найдены
            </div>
          )}
        </div>

        {/* Resources */}
        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Полезные ресурсы
          </h2>
          <div className="space-y-2">
            <a
              href="https://developer.mozilla.org/ru/docs/Web/CSS"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 ${
                theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              <ExternalLink className="w-4 h-4" />
              MDN Web Docs - CSS
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
