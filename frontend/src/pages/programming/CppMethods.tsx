import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface CppMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const cppMethods: CppMethod[] = [
  // Vector методы
  { method: 'push_back()', description: 'Добавляет элемент в конец вектора', category: 'Vector', example: 'vec.push_back(5)', returns: 'void' },
  { method: 'pop_back()', description: 'Удаляет последний элемент', category: 'Vector', example: 'vec.pop_back()', returns: 'void' },
  { method: 'size()', description: 'Возвращает размер вектора', category: 'Vector', example: 'vec.size()', returns: 'size_t' },
  { method: 'empty()', description: 'Проверяет, пуст ли вектор', category: 'Vector', example: 'vec.empty()', returns: 'bool' },
  { method: 'clear()', description: 'Очищает вектор', category: 'Vector', example: 'vec.clear()', returns: 'void' },
  { method: 'at()', description: 'Доступ к элементу с проверкой границ', category: 'Vector', example: 'vec.at(0)', returns: 'T&' },
  { method: 'front()', description: 'Возвращает первый элемент', category: 'Vector', example: 'vec.front()', returns: 'T&' },
  { method: 'back()', description: 'Возвращает последний элемент', category: 'Vector', example: 'vec.back()', returns: 'T&' },
  { method: 'insert()', description: 'Вставляет элемент', category: 'Vector', example: 'vec.insert(it, 5)', returns: 'iterator' },
  { method: 'erase()', description: 'Удаляет элемент', category: 'Vector', example: 'vec.erase(it)', returns: 'iterator' },
  
  // String методы
  { method: 'length()', description: 'Возвращает длину строки', category: 'String', example: 'str.length()', returns: 'size_t' },
  { method: 'substr()', description: 'Возвращает подстроку', category: 'String', example: 'str.substr(0, 5)', returns: 'string' },
  { method: 'find()', description: 'Находит подстроку', category: 'String', example: 'str.find("sub")', returns: 'size_t' },
  { method: 'append()', description: 'Добавляет строку', category: 'String', example: 'str.append("text")', returns: 'string&' },
  { method: 'replace()', description: 'Заменяет часть строки', category: 'String', example: 'str.replace(0, 5, "new")', returns: 'string&' },
  { method: 'c_str()', description: 'Возвращает C-строку', category: 'String', example: 'str.c_str()', returns: 'const char*' },
  { method: 'compare()', description: 'Сравнивает строки', category: 'String', example: 'str.compare("other")', returns: 'int' },
  
  // Map методы
  { method: 'insert()', description: 'Вставляет пару ключ-значение', category: 'Map', example: 'map.insert({key, value})', returns: 'pair<iterator, bool>' },
  { method: 'erase()', description: 'Удаляет элемент по ключу', category: 'Map', example: 'map.erase(key)', returns: 'size_t' },
  { method: 'find()', description: 'Находит элемент по ключу', category: 'Map', example: 'map.find(key)', returns: 'iterator' },
  { method: 'count()', description: 'Подсчитывает элементы с ключом', category: 'Map', example: 'map.count(key)', returns: 'size_t' },
  { method: 'clear()', description: 'Очищает map', category: 'Map', example: 'map.clear()', returns: 'void' },
  
  // Set методы
  { method: 'insert()', description: 'Вставляет элемент', category: 'Set', example: 'set.insert(5)', returns: 'pair<iterator, bool>' },
  { method: 'erase()', description: 'Удаляет элемент', category: 'Set', example: 'set.erase(5)', returns: 'size_t' },
  { method: 'find()', description: 'Находит элемент', category: 'Set', example: 'set.find(5)', returns: 'iterator' },
  { method: 'count()', description: 'Проверяет наличие элемента', category: 'Set', example: 'set.count(5)', returns: 'size_t' },
  
  // Algorithm
  { method: 'sort()', description: 'Сортирует диапазон', category: 'Algorithm', example: 'sort(vec.begin(), vec.end())', returns: 'void' },
  { method: 'reverse()', description: 'Переворачивает диапазон', category: 'Algorithm', example: 'reverse(vec.begin(), vec.end())', returns: 'void' },
  { method: 'find()', description: 'Находит элемент в диапазоне', category: 'Algorithm', example: 'find(vec.begin(), vec.end(), 5)', returns: 'iterator' },
  { method: 'count()', description: 'Подсчитывает элементы', category: 'Algorithm', example: 'count(vec.begin(), vec.end(), 5)', returns: 'int' },
  { method: 'max_element()', description: 'Находит максимальный элемент', category: 'Algorithm', example: 'max_element(vec.begin(), vec.end())', returns: 'iterator' },
  { method: 'min_element()', description: 'Находит минимальный элемент', category: 'Algorithm', example: 'min_element(vec.begin(), vec.end())', returns: 'iterator' },
];

export default function CppMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(cppMethods.map(method => method.category)))];

  const filteredMethods = cppMethods.filter(method => {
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
              <LanguageIcon language="cpp" className={`text-4xl ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                C++ методы
              </h1>
            </div>
            <FavoriteButton
              toolId="cpp-methods"
              toolName="C++ методы"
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
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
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
                    theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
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
