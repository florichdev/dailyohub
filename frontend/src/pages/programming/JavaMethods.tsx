import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface JavaMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const javaMethods: JavaMethod[] = [
  // String методы
  { method: 'length()', description: 'Возвращает длину строки', category: 'String', example: 'str.length()', returns: 'int' },
  { method: 'charAt()', description: 'Возвращает символ по индексу', category: 'String', example: 'str.charAt(0)', returns: 'char' },
  { method: 'substring()', description: 'Извлекает подстроку', category: 'String', example: 'str.substring(0, 5)', returns: 'String' },
  { method: 'toLowerCase()', description: 'Преобразует в нижний регистр', category: 'String', example: 'str.toLowerCase()', returns: 'String' },
  { method: 'toUpperCase()', description: 'Преобразует в верхний регистр', category: 'String', example: 'str.toUpperCase()', returns: 'String' },
  { method: 'trim()', description: 'Удаляет пробелы с начала и конца', category: 'String', example: 'str.trim()', returns: 'String' },
  { method: 'replace()', description: 'Заменяет подстроку', category: 'String', example: 'str.replace("old", "new")', returns: 'String' },
  { method: 'split()', description: 'Разбивает строку на массив', category: 'String', example: 'str.split(",")', returns: 'String[]' },
  { method: 'contains()', description: 'Проверяет наличие подстроки', category: 'String', example: 'str.contains("sub")', returns: 'boolean' },
  { method: 'startsWith()', description: 'Проверяет начало строки', category: 'String', example: 'str.startsWith("Hello")', returns: 'boolean' },
  { method: 'endsWith()', description: 'Проверяет конец строки', category: 'String', example: 'str.endsWith("!")', returns: 'boolean' },
  { method: 'indexOf()', description: 'Возвращает индекс первого вхождения', category: 'String', example: 'str.indexOf("a")', returns: 'int' },
  { method: 'equals()', description: 'Сравнивает строки', category: 'String', example: 'str1.equals(str2)', returns: 'boolean' },
  { method: 'concat()', description: 'Объединяет строки', category: 'String', example: 'str1.concat(str2)', returns: 'String' },
  
  // ArrayList методы
  { method: 'add()', description: 'Добавляет элемент в список', category: 'ArrayList', example: 'list.add("item")', returns: 'boolean' },
  { method: 'get()', description: 'Получает элемент по индексу', category: 'ArrayList', example: 'list.get(0)', returns: 'E' },
  { method: 'set()', description: 'Заменяет элемент по индексу', category: 'ArrayList', example: 'list.set(0, "new")', returns: 'E' },
  { method: 'remove()', description: 'Удаляет элемент', category: 'ArrayList', example: 'list.remove(0)', returns: 'E' },
  { method: 'size()', description: 'Возвращает размер списка', category: 'ArrayList', example: 'list.size()', returns: 'int' },
  { method: 'clear()', description: 'Очищает список', category: 'ArrayList', example: 'list.clear()', returns: 'void' },
  { method: 'contains()', description: 'Проверяет наличие элемента', category: 'ArrayList', example: 'list.contains("item")', returns: 'boolean' },
  { method: 'indexOf()', description: 'Возвращает индекс элемента', category: 'ArrayList', example: 'list.indexOf("item")', returns: 'int' },
  { method: 'isEmpty()', description: 'Проверяет, пуст ли список', category: 'ArrayList', example: 'list.isEmpty()', returns: 'boolean' },
  
  // HashMap методы
  { method: 'put()', description: 'Добавляет пару ключ-значение', category: 'HashMap', example: 'map.put("key", "value")', returns: 'V' },
  { method: 'get()', description: 'Получает значение по ключу', category: 'HashMap', example: 'map.get("key")', returns: 'V' },
  { method: 'remove()', description: 'Удаляет пару по ключу', category: 'HashMap', example: 'map.remove("key")', returns: 'V' },
  { method: 'containsKey()', description: 'Проверяет наличие ключа', category: 'HashMap', example: 'map.containsKey("key")', returns: 'boolean' },
  { method: 'containsValue()', description: 'Проверяет наличие значения', category: 'HashMap', example: 'map.containsValue("value")', returns: 'boolean' },
  { method: 'keySet()', description: 'Возвращает множество ключей', category: 'HashMap', example: 'map.keySet()', returns: 'Set<K>' },
  { method: 'values()', description: 'Возвращает коллекцию значений', category: 'HashMap', example: 'map.values()', returns: 'Collection<V>' },
  { method: 'size()', description: 'Возвращает размер карты', category: 'HashMap', example: 'map.size()', returns: 'int' },
  
  // Math методы
  { method: 'Math.abs()', description: 'Абсолютное значение', category: 'Math', example: 'Math.abs(-5)', returns: 'int/double' },
  { method: 'Math.max()', description: 'Максимальное значение', category: 'Math', example: 'Math.max(5, 10)', returns: 'int/double' },
  { method: 'Math.min()', description: 'Минимальное значение', category: 'Math', example: 'Math.min(5, 10)', returns: 'int/double' },
  { method: 'Math.pow()', description: 'Возведение в степень', category: 'Math', example: 'Math.pow(2, 3)', returns: 'double' },
  { method: 'Math.sqrt()', description: 'Квадратный корень', category: 'Math', example: 'Math.sqrt(16)', returns: 'double' },
  { method: 'Math.round()', description: 'Округление', category: 'Math', example: 'Math.round(3.7)', returns: 'long' },
  { method: 'Math.floor()', description: 'Округление вниз', category: 'Math', example: 'Math.floor(3.7)', returns: 'double' },
  { method: 'Math.ceil()', description: 'Округление вверх', category: 'Math', example: 'Math.ceil(3.2)', returns: 'double' },
  { method: 'Math.random()', description: 'Случайное число от 0 до 1', category: 'Math', example: 'Math.random()', returns: 'double' },
  
  // Arrays методы
  { method: 'Arrays.sort()', description: 'Сортирует массив', category: 'Arrays', example: 'Arrays.sort(arr)', returns: 'void' },
  { method: 'Arrays.toString()', description: 'Преобразует массив в строку', category: 'Arrays', example: 'Arrays.toString(arr)', returns: 'String' },
  { method: 'Arrays.copyOf()', description: 'Копирует массив', category: 'Arrays', example: 'Arrays.copyOf(arr, len)', returns: 'T[]' },
  { method: 'Arrays.fill()', description: 'Заполняет массив значением', category: 'Arrays', example: 'Arrays.fill(arr, 0)', returns: 'void' },
  { method: 'Arrays.equals()', description: 'Сравнивает массивы', category: 'Arrays', example: 'Arrays.equals(arr1, arr2)', returns: 'boolean' },
  
  // Collections методы
  { method: 'Collections.sort()', description: 'Сортирует список', category: 'Collections', example: 'Collections.sort(list)', returns: 'void' },
  { method: 'Collections.reverse()', description: 'Переворачивает список', category: 'Collections', example: 'Collections.reverse(list)', returns: 'void' },
  { method: 'Collections.shuffle()', description: 'Перемешивает список', category: 'Collections', example: 'Collections.shuffle(list)', returns: 'void' },
  { method: 'Collections.max()', description: 'Находит максимальный элемент', category: 'Collections', example: 'Collections.max(list)', returns: 'T' },
  { method: 'Collections.min()', description: 'Находит минимальный элемент', category: 'Collections', example: 'Collections.min(list)', returns: 'T' },
];

export default function JavaMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(javaMethods.map(method => method.category)))];

  const filteredMethods = javaMethods.filter(method => {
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
              <LanguageIcon language="java" className={`text-4xl ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Java методы
              </h1>
            </div>
            <FavoriteButton
              toolId="java-methods"
              toolName="Java методы"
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
                placeholder="Поиск метода..."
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

          {/* Methods Grid */}
          <div className="grid gap-4">
            {filteredMethods.map((method, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <code className={`text-lg font-mono font-semibold ${
                      theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                    }`}>
                      {method.method}
                    </code>
                    <span className={`px-2 py-1 text-xs rounded ${
                      theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {method.category}
                    </span>
                  </div>
                </div>
                <p className={`mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  {method.description}
                </p>
                <div className={`p-3 rounded-lg font-mono text-sm ${
                  theme === 'dark' ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-800'
                }`}>
                  {method.example}
                </div>
                <div className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Возвращает: <code className="font-mono">{method.returns}</code>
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
