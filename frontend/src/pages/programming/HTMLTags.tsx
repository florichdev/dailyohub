import { useState } from 'react';
import { ArrowLeft, Search, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface HTMLTag {
  tag: string;
  description: string;
  category: string;
  example: string;
}

const htmlTags: HTMLTag[] = [
  // Структура документа
  { tag: '<!DOCTYPE>', description: 'Определяет тип документа', category: 'Структура', example: '<!DOCTYPE html>' },
  { tag: '<html>', description: 'Корневой элемент HTML-документа', category: 'Структура', example: '<html lang="ru"></html>' },
  { tag: '<head>', description: 'Контейнер для метаданных', category: 'Структура', example: '<head><title>Заголовок</title></head>' },
  { tag: '<title>', description: 'Заголовок документа', category: 'Структура', example: '<title>Моя страница</title>' },
  { tag: '<body>', description: 'Тело документа', category: 'Структура', example: '<body>Контент</body>' },
  { tag: '<meta>', description: 'Метаданные документа', category: 'Структура', example: '<meta charset="UTF-8">' },
  { tag: '<link>', description: 'Связь с внешними ресурсами', category: 'Структура', example: '<link rel="stylesheet" href="style.css">' },
  
  // Текст
  { tag: '<h1>-<h6>', description: 'Заголовки разных уровней', category: 'Текст', example: '<h1>Главный заголовок</h1>' },
  { tag: '<p>', description: 'Параграф текста', category: 'Текст', example: '<p>Текст параграфа</p>' },
  { tag: '<span>', description: 'Строчный контейнер', category: 'Текст', example: '<span>Текст</span>' },
  { tag: '<strong>', description: 'Важный текст (жирный)', category: 'Текст', example: '<strong>Важно</strong>' },
  { tag: '<em>', description: 'Выделенный текст (курсив)', category: 'Текст', example: '<em>Акцент</em>' },
  { tag: '<br>', description: 'Перенос строки', category: 'Текст', example: 'Строка 1<br>Строка 2' },
  { tag: '<hr>', description: 'Горизонтальная линия', category: 'Текст', example: '<hr>' },
  
  // Списки
  { tag: '<ul>', description: 'Маркированный список', category: 'Списки', example: '<ul><li>Элемент</li></ul>' },
  { tag: '<ol>', description: 'Нумерованный список', category: 'Списки', example: '<ol><li>Первый</li></ol>' },
  { tag: '<li>', description: 'Элемент списка', category: 'Списки', example: '<li>Элемент списка</li>' },
  { tag: '<dl>', description: 'Список определений', category: 'Списки', example: '<dl><dt>Термин</dt><dd>Определение</dd></dl>' },
  
  // Ссылки и медиа
  { tag: '<a>', description: 'Гиперссылка', category: 'Ссылки', example: '<a href="url">Ссылка</a>' },
  { tag: '<img>', description: 'Изображение', category: 'Медиа', example: '<img src="image.jpg" alt="Описание">' },
  { tag: '<video>', description: 'Видео', category: 'Медиа', example: '<video src="video.mp4" controls></video>' },
  { tag: '<audio>', description: 'Аудио', category: 'Медиа', example: '<audio src="audio.mp3" controls></audio>' },
  
  // Формы
  { tag: '<form>', description: 'HTML форма', category: 'Формы', example: '<form action="/submit" method="post"></form>' },
  { tag: '<input>', description: 'Поле ввода', category: 'Формы', example: '<input type="text" name="username">' },
  { tag: '<button>', description: 'Кнопка', category: 'Формы', example: '<button type="submit">Отправить</button>' },
  { tag: '<textarea>', description: 'Многострочное поле', category: 'Формы', example: '<textarea rows="4"></textarea>' },
  { tag: '<select>', description: 'Выпадающий список', category: 'Формы', example: '<select><option>Вариант</option></select>' },
  { tag: '<label>', description: 'Метка для элемента формы', category: 'Формы', example: '<label for="name">Имя:</label>' },
  
  // Таблицы
  { tag: '<table>', description: 'Таблица', category: 'Таблицы', example: '<table><tr><td>Ячейка</td></tr></table>' },
  { tag: '<tr>', description: 'Строка таблицы', category: 'Таблицы', example: '<tr><td>Данные</td></tr>' },
  { tag: '<td>', description: 'Ячейка таблицы', category: 'Таблицы', example: '<td>Содержимое</td>' },
  { tag: '<th>', description: 'Заголовок таблицы', category: 'Таблицы', example: '<th>Заголовок</th>' },
  
  // Семантика
  { tag: '<header>', description: 'Шапка страницы/секции', category: 'Семантика', example: '<header><h1>Заголовок</h1></header>' },
  { tag: '<nav>', description: 'Навигация', category: 'Семантика', example: '<nav><a href="/">Главная</a></nav>' },
  { tag: '<main>', description: 'Основное содержимое', category: 'Семантика', example: '<main>Контент</main>' },
  { tag: '<section>', description: 'Секция документа', category: 'Семантика', example: '<section><h2>Раздел</h2></section>' },
  { tag: '<article>', description: 'Независимая статья', category: 'Семантика', example: '<article><h2>Статья</h2></article>' },
  { tag: '<aside>', description: 'Боковая панель', category: 'Семантика', example: '<aside>Дополнительно</aside>' },
  { tag: '<footer>', description: 'Подвал страницы/секции', category: 'Семантика', example: '<footer>© 2024</footer>' },
  
  // Контейнеры
  { tag: '<div>', description: 'Блочный контейнер', category: 'Контейнеры', example: '<div class="container">Контент</div>' },
  { tag: '<iframe>', description: 'Встроенный фрейм', category: 'Контейнеры', example: '<iframe src="page.html"></iframe>' },
];

export default function HTMLTags() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(htmlTags.map(tag => tag.category)))];

  const filteredTags = htmlTags.filter(tag => {
    const matchesSearch = tag.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tag.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Все' || tag.category === selectedCategory;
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
              <LanguageIcon language="html" className={`text-4xl ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                HTML теги
              </h1>
            </div>
            <FavoriteButton
              toolId="html-tags"
              toolName="HTML Теги"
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
                placeholder="Поиск тега..."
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
                      ? 'bg-orange-600 text-white'
                      : 'bg-orange-500 text-white'
                    : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Tags Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {filteredTags.map((tag, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <code className={`text-lg font-mono font-bold ${
                    theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                  }`}>
                    {tag.tag}
                  </code>
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {tag.category}
                  </span>
                </div>
                <p className={`text-sm mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  {tag.description}
                </p>
                <div className={`p-2 rounded bg-black/20 ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
                }`}>
                  <code className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
                    {tag.example}
                  </code>
                </div>
              </div>
            ))}
          </div>

          {filteredTags.length === 0 && (
            <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Теги не найдены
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
              href="https://developer.mozilla.org/ru/docs/Web/HTML"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 ${
                theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              <ExternalLink className="w-4 h-4" />
              MDN Web Docs - HTML
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
