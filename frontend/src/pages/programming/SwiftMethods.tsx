import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface SwiftMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const swiftMethods: SwiftMethod[] = [
  // Array методы
  { method: 'append()', description: 'Добавляет элемент в конец массива', category: 'Array', example: 'arr.append(5)', returns: 'Void' },
  { method: 'insert()', description: 'Вставляет элемент по индексу', category: 'Array', example: 'arr.insert(5, at: 0)', returns: 'Void' },
  { method: 'remove()', description: 'Удаляет элемент по индексу', category: 'Array', example: 'arr.remove(at: 0)', returns: 'Element' },
  { method: 'removeAll()', description: 'Удаляет все элементы', category: 'Array', example: 'arr.removeAll()', returns: 'Void' },
  { method: 'count', description: 'Возвращает количество элементов', category: 'Array', example: 'arr.count', returns: 'Int' },
  { method: 'isEmpty', description: 'Проверяет, пуст ли массив', category: 'Array', example: 'arr.isEmpty', returns: 'Bool' },
  { method: 'first', description: 'Возвращает первый элемент', category: 'Array', example: 'arr.first', returns: 'Element?' },
  { method: 'last', description: 'Возвращает последний элемент', category: 'Array', example: 'arr.last', returns: 'Element?' },
  { method: 'contains()', description: 'Проверяет наличие элемента', category: 'Array', example: 'arr.contains(5)', returns: 'Bool' },
  
  // String методы
  { method: 'count', description: 'Возвращает количество символов', category: 'String', example: 'str.count', returns: 'Int' },
  { method: 'isEmpty', description: 'Проверяет, пуста ли строка', category: 'String', example: 'str.isEmpty', returns: 'Bool' },
  { method: 'uppercased()', description: 'Преобразует в верхний регистр', category: 'String', example: 'str.uppercased()', returns: 'String' },
  { method: 'lowercased()', description: 'Преобразует в нижний регистр', category: 'String', example: 'str.lowercased()', returns: 'String' },
  { method: 'trimmingCharacters()', description: 'Удаляет символы с краев', category: 'String', example: 'str.trimmingCharacters(in: .whitespaces)', returns: 'String' },
  { method: 'split()', description: 'Разбивает строку', category: 'String', example: 'str.split(separator: ",")', returns: '[Substring]' },
  { method: 'replacingOccurrences()', description: 'Заменяет подстроку', category: 'String', example: 'str.replacingOccurrences(of: "old", with: "new")', returns: 'String' },
  { method: 'contains()', description: 'Проверяет наличие подстроки', category: 'String', example: 'str.contains("sub")', returns: 'Bool' },
  { method: 'hasPrefix()', description: 'Проверяет префикс', category: 'String', example: 'str.hasPrefix("Hello")', returns: 'Bool' },
  { method: 'hasSuffix()', description: 'Проверяет суффикс', category: 'String', example: 'str.hasSuffix("!")', returns: 'Bool' },
  
  // Dictionary методы
  { method: 'updateValue()', description: 'Обновляет значение по ключу', category: 'Dictionary', example: 'dict.updateValue(value, forKey: key)', returns: 'Value?' },
  { method: 'removeValue()', description: 'Удаляет значение по ключу', category: 'Dictionary', example: 'dict.removeValue(forKey: key)', returns: 'Value?' },
  { method: 'keys', description: 'Возвращает ключи словаря', category: 'Dictionary', example: 'dict.keys', returns: 'Keys' },
  { method: 'values', description: 'Возвращает значения словаря', category: 'Dictionary', example: 'dict.values', returns: 'Values' },
  { method: 'count', description: 'Возвращает размер словаря', category: 'Dictionary', example: 'dict.count', returns: 'Int' },
  { method: 'isEmpty', description: 'Проверяет, пуст ли словарь', category: 'Dictionary', example: 'dict.isEmpty', returns: 'Bool' },
  
  // Collection методы
  { method: 'map()', description: 'Преобразует элементы', category: 'Collection', example: 'arr.map { $0 * 2 }', returns: '[T]' },
  { method: 'filter()', description: 'Фильтрует элементы', category: 'Collection', example: 'arr.filter { $0 > 5 }', returns: '[Element]' },
  { method: 'reduce()', description: 'Сворачивает коллекцию', category: 'Collection', example: 'arr.reduce(0, +)', returns: 'Result' },
  { method: 'sorted()', description: 'Сортирует элементы', category: 'Collection', example: 'arr.sorted()', returns: '[Element]' },
  { method: 'first(where:)', description: 'Находит первый элемент', category: 'Collection', example: 'arr.first { $0 > 5 }', returns: 'Element?' },
  { method: 'contains(where:)', description: 'Проверяет наличие элементов', category: 'Collection', example: 'arr.contains { $0 > 5 }', returns: 'Bool' },
  { method: 'allSatisfy()', description: 'Проверяет все элементы', category: 'Collection', example: 'arr.allSatisfy { $0 > 0 }', returns: 'Bool' },
];

export default function SwiftMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(swiftMethods.map(method => method.category)))];

  const filteredMethods = swiftMethods.filter(method => {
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
              <LanguageIcon language="swift" className={`text-4xl ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Swift методы
              </h1>
            </div>
            <FavoriteButton
              toolId="swift-methods"
              toolName="Swift методы"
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
                      ? 'bg-orange-600 text-white'
                      : 'bg-orange-500 text-white'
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
                    theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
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
