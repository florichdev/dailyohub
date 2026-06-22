import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface GoMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const goMethods: GoMethod[] = [
  // Slice методы
  { method: 'append()', description: 'Добавляет элементы в срез', category: 'Slice', example: 'append(slice, elem)', returns: '[]T' },
  { method: 'len()', description: 'Возвращает длину среза', category: 'Slice', example: 'len(slice)', returns: 'int' },
  { method: 'cap()', description: 'Возвращает емкость среза', category: 'Slice', example: 'cap(slice)', returns: 'int' },
  { method: 'copy()', description: 'Копирует элементы среза', category: 'Slice', example: 'copy(dst, src)', returns: 'int' },
  { method: 'make()', description: 'Создает срез с заданной длиной', category: 'Slice', example: 'make([]int, 5)', returns: '[]T' },
  
  // String методы
  { method: 'strings.Contains()', description: 'Проверяет наличие подстроки', category: 'String', example: 'strings.Contains(s, substr)', returns: 'bool' },
  { method: 'strings.Split()', description: 'Разбивает строку', category: 'String', example: 'strings.Split(s, sep)', returns: '[]string' },
  { method: 'strings.Join()', description: 'Объединяет строки', category: 'String', example: 'strings.Join(slice, sep)', returns: 'string' },
  { method: 'strings.ToUpper()', description: 'Преобразует в верхний регистр', category: 'String', example: 'strings.ToUpper(s)', returns: 'string' },
  { method: 'strings.ToLower()', description: 'Преобразует в нижний регистр', category: 'String', example: 'strings.ToLower(s)', returns: 'string' },
  { method: 'strings.Trim()', description: 'Удаляет символы с краев', category: 'String', example: 'strings.Trim(s, cutset)', returns: 'string' },
  { method: 'strings.Replace()', description: 'Заменяет подстроку', category: 'String', example: 'strings.Replace(s, old, new, n)', returns: 'string' },
  { method: 'strings.HasPrefix()', description: 'Проверяет префикс', category: 'String', example: 'strings.HasPrefix(s, prefix)', returns: 'bool' },
  { method: 'strings.HasSuffix()', description: 'Проверяет суффикс', category: 'String', example: 'strings.HasSuffix(s, suffix)', returns: 'bool' },
  
  // Map методы
  { method: 'make(map)', description: 'Создает новую карту', category: 'Map', example: 'make(map[string]int)', returns: 'map[K]V' },
  { method: 'delete()', description: 'Удаляет элемент из карты', category: 'Map', example: 'delete(m, key)', returns: 'void' },
  { method: 'len()', description: 'Возвращает размер карты', category: 'Map', example: 'len(m)', returns: 'int' },
  
  // Fmt методы
  { method: 'fmt.Println()', description: 'Выводит строку с переносом', category: 'Fmt', example: 'fmt.Println("Hello")', returns: '(int, error)' },
  { method: 'fmt.Printf()', description: 'Форматированный вывод', category: 'Fmt', example: 'fmt.Printf("%d", num)', returns: '(int, error)' },
  { method: 'fmt.Sprintf()', description: 'Форматирует строку', category: 'Fmt', example: 'fmt.Sprintf("%d", num)', returns: 'string' },
  { method: 'fmt.Scan()', description: 'Читает ввод', category: 'Fmt', example: 'fmt.Scan(&var)', returns: '(int, error)' },
  
  // Error методы
  { method: 'errors.New()', description: 'Создает новую ошибку', category: 'Error', example: 'errors.New("error")', returns: 'error' },
  { method: 'fmt.Errorf()', description: 'Форматирует ошибку', category: 'Error', example: 'fmt.Errorf("error: %v", err)', returns: 'error' },
  
  // Time методы
  { method: 'time.Now()', description: 'Возвращает текущее время', category: 'Time', example: 'time.Now()', returns: 'Time' },
  { method: 'time.Sleep()', description: 'Приостанавливает выполнение', category: 'Time', example: 'time.Sleep(time.Second)', returns: 'void' },
  { method: 'time.Since()', description: 'Время с момента', category: 'Time', example: 'time.Since(t)', returns: 'Duration' },
  { method: 'time.Parse()', description: 'Парсит время из строки', category: 'Time', example: 'time.Parse(layout, value)', returns: '(Time, error)' },
];

export default function GoMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(goMethods.map(method => method.category)))];

  const filteredMethods = goMethods.filter(method => {
    const matchesSearch = method.method.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         method.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Все' || method.category === selectedCategory;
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
              <LanguageIcon language="go" className={`text-4xl ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Go методы
              </h1>
            </div>
            <FavoriteButton
              toolId="go-methods"
              toolName="Go методы"
              category="programming"
            />
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск метода..."
                className={`w-full pl-10 pr-4 py-3 rounded-xl ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white placeholder-gray-400'
                    : 'bg-gray-100 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedCategory === category
                    ? theme === 'dark'
                      ? 'bg-cyan-600 text-white'
                      : 'bg-cyan-500 text-white'
                    : theme === 'dark'
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid gap-4">
            {filteredMethods.map((method, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <code className={`text-lg font-semibold ${
                    theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'
                  }`}>
                    {method.method}
                  </code>
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'
                  }`}>
                    {method.category}
                  </span>
                </div>
                <p className={`mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  {method.description}
                </p>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  <div className="mb-1">
                    <span className="font-semibold">Пример: </span>
                    <code className={theme === 'dark' ? 'text-green-400' : 'text-green-600'}>
                      {method.example}
                    </code>
                  </div>
                  <div>
                    <span className="font-semibold">Возвращает: </span>
                    <code className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}>
                      {method.returns}
                    </code>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredMethods.length === 0 && (
            <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Методы не найдены
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
