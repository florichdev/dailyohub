import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface TypeScriptMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const typeScriptMethods: TypeScriptMethod[] = [
  // Array методы
  { method: 'push()', description: 'Добавляет элементы в конец массива', category: 'Array', example: 'arr.push(5)', returns: 'number' },
  { method: 'pop()', description: 'Удаляет последний элемент', category: 'Array', example: 'arr.pop()', returns: 'T | undefined' },
  { method: 'shift()', description: 'Удаляет первый элемент', category: 'Array', example: 'arr.shift()', returns: 'T | undefined' },
  { method: 'unshift()', description: 'Добавляет элементы в начало', category: 'Array', example: 'arr.unshift(5)', returns: 'number' },
  { method: 'map()', description: 'Преобразует элементы массива', category: 'Array', example: 'arr.map(x => x * 2)', returns: 'T[]' },
  { method: 'filter()', description: 'Фильтрует элементы массива', category: 'Array', example: 'arr.filter(x => x > 5)', returns: 'T[]' },
  { method: 'reduce()', description: 'Сворачивает массив', category: 'Array', example: 'arr.reduce((a, b) => a + b)', returns: 'T' },
  { method: 'find()', description: 'Находит первый элемент', category: 'Array', example: 'arr.find(x => x > 5)', returns: 'T | undefined' },
  { method: 'some()', description: 'Проверяет наличие элементов', category: 'Array', example: 'arr.some(x => x > 5)', returns: 'boolean' },
  { method: 'every()', description: 'Проверяет все элементы', category: 'Array', example: 'arr.every(x => x > 0)', returns: 'boolean' },
  
  // String методы
  { method: 'length', description: 'Возвращает длину строки', category: 'String', example: 'str.length', returns: 'number' },
  { method: 'toUpperCase()', description: 'Преобразует в верхний регистр', category: 'String', example: 'str.toUpperCase()', returns: 'string' },
  { method: 'toLowerCase()', description: 'Преобразует в нижний регистр', category: 'String', example: 'str.toLowerCase()', returns: 'string' },
  { method: 'trim()', description: 'Удаляет пробелы с краев', category: 'String', example: 'str.trim()', returns: 'string' },
  { method: 'split()', description: 'Разбивает строку', category: 'String', example: 'str.split(",")', returns: 'string[]' },
  { method: 'replace()', description: 'Заменяет подстроку', category: 'String', example: 'str.replace("old", "new")', returns: 'string' },
  { method: 'includes()', description: 'Проверяет наличие подстроки', category: 'String', example: 'str.includes("sub")', returns: 'boolean' },
  { method: 'startsWith()', description: 'Проверяет начало строки', category: 'String', example: 'str.startsWith("Hello")', returns: 'boolean' },
  { method: 'endsWith()', description: 'Проверяет конец строки', category: 'String', example: 'str.endsWith("!")', returns: 'boolean' },
  
  // Type Guards
  { method: 'typeof', description: 'Проверяет тип значения', category: 'Type Guards', example: 'typeof x === "string"', returns: 'boolean' },
  { method: 'instanceof', description: 'Проверяет экземпляр класса', category: 'Type Guards', example: 'x instanceof Date', returns: 'boolean' },
  { method: 'is', description: 'Пользовательская проверка типа', category: 'Type Guards', example: 'function isString(x): x is string', returns: 'boolean' },
  
  // Utility Types
  { method: 'Partial<T>', description: 'Делает все свойства необязательными', category: 'Utility Types', example: 'Partial<User>', returns: 'Type' },
  { method: 'Required<T>', description: 'Делает все свойства обязательными', category: 'Utility Types', example: 'Required<User>', returns: 'Type' },
  { method: 'Readonly<T>', description: 'Делает все свойства readonly', category: 'Utility Types', example: 'Readonly<User>', returns: 'Type' },
  { method: 'Pick<T, K>', description: 'Выбирает свойства из типа', category: 'Utility Types', example: 'Pick<User, "name">', returns: 'Type' },
  { method: 'Omit<T, K>', description: 'Исключает свойства из типа', category: 'Utility Types', example: 'Omit<User, "password">', returns: 'Type' },
  { method: 'Record<K, T>', description: 'Создает тип с ключами K и значениями T', category: 'Utility Types', example: 'Record<string, number>', returns: 'Type' },
  
  // Promise методы
  { method: 'then()', description: 'Обрабатывает успешное выполнение', category: 'Promise', example: 'promise.then(value => {})', returns: 'Promise<T>' },
  { method: 'catch()', description: 'Обрабатывает ошибку', category: 'Promise', example: 'promise.catch(err => {})', returns: 'Promise<T>' },
  { method: 'finally()', description: 'Выполняется в любом случае', category: 'Promise', example: 'promise.finally(() => {})', returns: 'Promise<T>' },
  { method: 'Promise.all()', description: 'Ждет выполнения всех промисов', category: 'Promise', example: 'Promise.all([p1, p2])', returns: 'Promise<T[]>' },
  { method: 'Promise.race()', description: 'Возвращает первый выполненный', category: 'Promise', example: 'Promise.race([p1, p2])', returns: 'Promise<T>' },
];

export default function TypeScriptMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(typeScriptMethods.map(method => method.category)))];

  const filteredMethods = typeScriptMethods.filter(method => {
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
              <LanguageIcon language="typescript" className={`text-4xl ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                TypeScript методы
              </h1>
            </div>
            <FavoriteButton
              toolId="typescript-methods"
              toolName="TypeScript методы"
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
