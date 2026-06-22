import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface RubyMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const rubyMethods: RubyMethod[] = [
  // Array методы
  { method: 'push()', description: 'Добавляет элемент в конец массива', category: 'Array', example: 'arr.push(5)', returns: 'Array' },
  { method: 'pop()', description: 'Удаляет последний элемент', category: 'Array', example: 'arr.pop', returns: 'Object' },
  { method: 'shift()', description: 'Удаляет первый элемент', category: 'Array', example: 'arr.shift', returns: 'Object' },
  { method: 'unshift()', description: 'Добавляет элемент в начало', category: 'Array', example: 'arr.unshift(5)', returns: 'Array' },
  { method: 'length', description: 'Возвращает длину массива', category: 'Array', example: 'arr.length', returns: 'Integer' },
  { method: 'each', description: 'Итерирует по элементам', category: 'Array', example: 'arr.each { |x| puts x }', returns: 'Array' },
  { method: 'map', description: 'Преобразует элементы', category: 'Array', example: 'arr.map { |x| x * 2 }', returns: 'Array' },
  { method: 'select', description: 'Фильтрует элементы', category: 'Array', example: 'arr.select { |x| x > 5 }', returns: 'Array' },
  { method: 'reject', description: 'Отклоняет элементы', category: 'Array', example: 'arr.reject { |x| x > 5 }', returns: 'Array' },
  { method: 'sort', description: 'Сортирует массив', category: 'Array', example: 'arr.sort', returns: 'Array' },
  
  // String методы
  { method: 'length', description: 'Возвращает длину строки', category: 'String', example: 'str.length', returns: 'Integer' },
  { method: 'upcase', description: 'Преобразует в верхний регистр', category: 'String', example: 'str.upcase', returns: 'String' },
  { method: 'downcase', description: 'Преобразует в нижний регистр', category: 'String', example: 'str.downcase', returns: 'String' },
  { method: 'capitalize', description: 'Делает первую букву заглавной', category: 'String', example: 'str.capitalize', returns: 'String' },
  { method: 'reverse', description: 'Переворачивает строку', category: 'String', example: 'str.reverse', returns: 'String' },
  { method: 'split', description: 'Разбивает строку', category: 'String', example: 'str.split(",")', returns: 'Array' },
  { method: 'gsub', description: 'Заменяет подстроку', category: 'String', example: 'str.gsub("old", "new")', returns: 'String' },
  { method: 'strip', description: 'Удаляет пробелы', category: 'String', example: 'str.strip', returns: 'String' },
  { method: 'include?', description: 'Проверяет наличие подстроки', category: 'String', example: 'str.include?("sub")', returns: 'Boolean' },
  
  // Hash методы
  { method: 'keys', description: 'Возвращает ключи', category: 'Hash', example: 'hash.keys', returns: 'Array' },
  { method: 'values', description: 'Возвращает значения', category: 'Hash', example: 'hash.values', returns: 'Array' },
  { method: 'has_key?', description: 'Проверяет наличие ключа', category: 'Hash', example: 'hash.has_key?(:key)', returns: 'Boolean' },
  { method: 'merge', description: 'Объединяет хеши', category: 'Hash', example: 'hash.merge(other)', returns: 'Hash' },
  { method: 'delete', description: 'Удаляет элемент по ключу', category: 'Hash', example: 'hash.delete(:key)', returns: 'Object' },
  { method: 'each', description: 'Итерирует по парам', category: 'Hash', example: 'hash.each { |k, v| }', returns: 'Hash' },
  
  // Enumerable
  { method: 'reduce', description: 'Сворачивает коллекцию', category: 'Enumerable', example: 'arr.reduce(:+)', returns: 'Object' },
  { method: 'find', description: 'Находит первый элемент', category: 'Enumerable', example: 'arr.find { |x| x > 5 }', returns: 'Object' },
  { method: 'count', description: 'Подсчитывает элементы', category: 'Enumerable', example: 'arr.count { |x| x > 5 }', returns: 'Integer' },
  { method: 'any?', description: 'Проверяет наличие элементов', category: 'Enumerable', example: 'arr.any? { |x| x > 5 }', returns: 'Boolean' },
  { method: 'all?', description: 'Проверяет все элементы', category: 'Enumerable', example: 'arr.all? { |x| x > 0 }', returns: 'Boolean' },
];

export default function RubyMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(rubyMethods.map(method => method.category)))];

  const filteredMethods = rubyMethods.filter(method => {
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
              <LanguageIcon language="ruby" className={`text-4xl ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Ruby методы
              </h1>
            </div>
            <FavoriteButton
              toolId="ruby-methods"
              toolName="Ruby методы"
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
                      ? 'bg-red-600 text-white'
                      : 'bg-red-500 text-white'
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
                    theme === 'dark' ? 'text-red-400' : 'text-red-600'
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
