import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface RustMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const rustMethods: RustMethod[] = [
  // Vec методы
  { method: 'push()', description: 'Добавляет элемент в конец вектора', category: 'Vec', example: 'vec.push(5)', returns: '()' },
  { method: 'pop()', description: 'Удаляет последний элемент', category: 'Vec', example: 'vec.pop()', returns: 'Option<T>' },
  { method: 'len()', description: 'Возвращает длину вектора', category: 'Vec', example: 'vec.len()', returns: 'usize' },
  { method: 'is_empty()', description: 'Проверяет, пуст ли вектор', category: 'Vec', example: 'vec.is_empty()', returns: 'bool' },
  { method: 'clear()', description: 'Очищает вектор', category: 'Vec', example: 'vec.clear()', returns: '()' },
  { method: 'insert()', description: 'Вставляет элемент по индексу', category: 'Vec', example: 'vec.insert(0, 5)', returns: '()' },
  { method: 'remove()', description: 'Удаляет элемент по индексу', category: 'Vec', example: 'vec.remove(0)', returns: 'T' },
  { method: 'append()', description: 'Добавляет элементы другого вектора', category: 'Vec', example: 'vec.append(&mut other)', returns: '()' },
  
  // String методы
  { method: 'len()', description: 'Возвращает длину строки в байтах', category: 'String', example: 's.len()', returns: 'usize' },
  { method: 'is_empty()', description: 'Проверяет, пуста ли строка', category: 'String', example: 's.is_empty()', returns: 'bool' },
  { method: 'push()', description: 'Добавляет символ в конец', category: 'String', example: 's.push(\'c\')', returns: '()' },
  { method: 'push_str()', description: 'Добавляет строку в конец', category: 'String', example: 's.push_str("text")', returns: '()' },
  { method: 'pop()', description: 'Удаляет последний символ', category: 'String', example: 's.pop()', returns: 'Option<char>' },
  { method: 'contains()', description: 'Проверяет наличие подстроки', category: 'String', example: 's.contains("sub")', returns: 'bool' },
  { method: 'replace()', description: 'Заменяет подстроку', category: 'String', example: 's.replace("old", "new")', returns: 'String' },
  { method: 'trim()', description: 'Удаляет пробелы с краев', category: 'String', example: 's.trim()', returns: '&str' },
  { method: 'split()', description: 'Разбивает строку', category: 'String', example: 's.split(\',\')', returns: 'Split<char>' },
  
  // HashMap методы
  { method: 'insert()', description: 'Вставляет пару ключ-значение', category: 'HashMap', example: 'map.insert(key, value)', returns: 'Option<V>' },
  { method: 'get()', description: 'Получает значение по ключу', category: 'HashMap', example: 'map.get(&key)', returns: 'Option<&V>' },
  { method: 'remove()', description: 'Удаляет элемент по ключу', category: 'HashMap', example: 'map.remove(&key)', returns: 'Option<V>' },
  { method: 'contains_key()', description: 'Проверяет наличие ключа', category: 'HashMap', example: 'map.contains_key(&key)', returns: 'bool' },
  { method: 'len()', description: 'Возвращает размер карты', category: 'HashMap', example: 'map.len()', returns: 'usize' },
  { method: 'clear()', description: 'Очищает карту', category: 'HashMap', example: 'map.clear()', returns: '()' },
  
  // Iterator методы
  { method: 'map()', description: 'Преобразует элементы', category: 'Iterator', example: 'iter.map(|x| x * 2)', returns: 'Map<I, F>' },
  { method: 'filter()', description: 'Фильтрует элементы', category: 'Iterator', example: 'iter.filter(|x| x > 5)', returns: 'Filter<I, P>' },
  { method: 'collect()', description: 'Собирает в коллекцию', category: 'Iterator', example: 'iter.collect()', returns: 'B' },
  { method: 'fold()', description: 'Сворачивает итератор', category: 'Iterator', example: 'iter.fold(0, |acc, x| acc + x)', returns: 'B' },
  { method: 'find()', description: 'Находит первый элемент', category: 'Iterator', example: 'iter.find(|x| x > 5)', returns: 'Option<T>' },
  { method: 'any()', description: 'Проверяет наличие элементов', category: 'Iterator', example: 'iter.any(|x| x > 5)', returns: 'bool' },
  { method: 'all()', description: 'Проверяет все элементы', category: 'Iterator', example: 'iter.all(|x| x > 0)', returns: 'bool' },
];

export default function RustMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(rustMethods.map(method => method.category)))];

  const filteredMethods = rustMethods.filter(method => {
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
              <LanguageIcon language="rust" className={`text-4xl ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Rust методы
              </h1>
            </div>
            <FavoriteButton
              toolId="rust-methods"
              toolName="Rust методы"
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
