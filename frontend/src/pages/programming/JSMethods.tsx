import { useState } from 'react';
import { ArrowLeft, Search, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface JSMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const jsMethods: JSMethod[] = [
  // Array методы
  { method: 'push()', description: 'Добавляет элемент в конец массива', category: 'Array', example: 'arr.push(5)', returns: 'новая длина' },
  { method: 'pop()', description: 'Удаляет последний элемент', category: 'Array', example: 'arr.pop()', returns: 'удаленный элемент' },
  { method: 'shift()', description: 'Удаляет первый элемент', category: 'Array', example: 'arr.shift()', returns: 'удаленный элемент' },
  { method: 'unshift()', description: 'Добавляет элемент в начало', category: 'Array', example: 'arr.unshift(1)', returns: 'новая длина' },
  { method: 'map()', description: 'Создает новый массив с результатами вызова функции', category: 'Array', example: 'arr.map(x => x * 2)', returns: 'новый массив' },
  { method: 'filter()', description: 'Создает массив с элементами, прошедшими проверку', category: 'Array', example: 'arr.filter(x => x > 5)', returns: 'новый массив' },
  { method: 'reduce()', description: 'Применяет функцию к аккумулятору и каждому элементу', category: 'Array', example: 'arr.reduce((a,b) => a+b, 0)', returns: 'одно значение' },
  { method: 'forEach()', description: 'Выполняет функцию для каждого элемента', category: 'Array', example: 'arr.forEach(x => console.log(x))', returns: 'undefined' },
  { method: 'find()', description: 'Возвращает первый найденный элемент', category: 'Array', example: 'arr.find(x => x > 10)', returns: 'элемент | undefined' },
  { method: 'findIndex()', description: 'Возвращает индекс первого найденного элемента', category: 'Array', example: 'arr.findIndex(x => x > 10)', returns: 'индекс | -1' },
  { method: 'some()', description: 'Проверяет, удовлетворяет ли хотя бы один элемент условию', category: 'Array', example: 'arr.some(x => x > 5)', returns: 'boolean' },
  { method: 'every()', description: 'Проверяет, удовлетворяют ли все элементы условию', category: 'Array', example: 'arr.every(x => x > 0)', returns: 'boolean' },
  { method: 'slice()', description: 'Возвращает копию части массива', category: 'Array', example: 'arr.slice(1, 3)', returns: 'новый массив' },
  { method: 'splice()', description: 'Изменяет содержимое массива', category: 'Array', example: 'arr.splice(2, 1, "new")', returns: 'удаленные элементы' },
  { method: 'concat()', description: 'Объединяет массивы', category: 'Array', example: 'arr1.concat(arr2)', returns: 'новый массив' },
  { method: 'join()', description: 'Объединяет элементы в строку', category: 'Array', example: 'arr.join(", ")', returns: 'string' },
  { method: 'reverse()', description: 'Переворачивает массив', category: 'Array', example: 'arr.reverse()', returns: 'измененный массив' },
  { method: 'sort()', description: 'Сортирует массив', category: 'Array', example: 'arr.sort((a,b) => a-b)', returns: 'отсортированный массив' },
  
  // String методы
  { method: 'charAt()', description: 'Возвращает символ по индексу', category: 'String', example: 'str.charAt(0)', returns: 'string' },
  { method: 'concat()', description: 'Объединяет строки', category: 'String', example: 'str1.concat(str2)', returns: 'string' },
  { method: 'includes()', description: 'Проверяет наличие подстроки', category: 'String', example: 'str.includes("hello")', returns: 'boolean' },
  { method: 'indexOf()', description: 'Возвращает индекс первого вхождения', category: 'String', example: 'str.indexOf("a")', returns: 'number | -1' },
  { method: 'lastIndexOf()', description: 'Возвращает индекс последнего вхождения', category: 'String', example: 'str.lastIndexOf("a")', returns: 'number | -1' },
  { method: 'slice()', description: 'Извлекает часть строки', category: 'String', example: 'str.slice(0, 5)', returns: 'string' },
  { method: 'substring()', description: 'Возвращает подстроку', category: 'String', example: 'str.substring(0, 5)', returns: 'string' },
  { method: 'toLowerCase()', description: 'Преобразует в нижний регистр', category: 'String', example: 'str.toLowerCase()', returns: 'string' },
  { method: 'toUpperCase()', description: 'Преобразует в верхний регистр', category: 'String', example: 'str.toUpperCase()', returns: 'string' },
  { method: 'trim()', description: 'Удаляет пробелы с начала и конца', category: 'String', example: 'str.trim()', returns: 'string' },
  { method: 'split()', description: 'Разбивает строку на массив', category: 'String', example: 'str.split(",")', returns: 'array' },
  { method: 'replace()', description: 'Заменяет подстроку', category: 'String', example: 'str.replace("old", "new")', returns: 'string' },
  { method: 'repeat()', description: 'Повторяет строку', category: 'String', example: 'str.repeat(3)', returns: 'string' },
  { method: 'startsWith()', description: 'Проверяет начало строки', category: 'String', example: 'str.startsWith("Hello")', returns: 'boolean' },
  { method: 'endsWith()', description: 'Проверяет конец строки', category: 'String', example: 'str.endsWith("!")', returns: 'boolean' },
  
  // Object методы
  { method: 'Object.keys()', description: 'Возвращает массив ключей', category: 'Object', example: 'Object.keys(obj)', returns: 'array' },
  { method: 'Object.values()', description: 'Возвращает массив значений', category: 'Object', example: 'Object.values(obj)', returns: 'array' },
  { method: 'Object.entries()', description: 'Возвращает массив пар [ключ, значение]', category: 'Object', example: 'Object.entries(obj)', returns: 'array' },
  { method: 'Object.assign()', description: 'Копирует свойства объектов', category: 'Object', example: 'Object.assign({}, obj1, obj2)', returns: 'object' },
  { method: 'Object.freeze()', description: 'Замораживает объект', category: 'Object', example: 'Object.freeze(obj)', returns: 'object' },
  { method: 'hasOwnProperty()', description: 'Проверяет наличие свойства', category: 'Object', example: 'obj.hasOwnProperty("key")', returns: 'boolean' },
  
  // Math методы
  { method: 'Math.round()', description: 'Округляет до ближайшего целого', category: 'Math', example: 'Math.round(4.7)', returns: 'number' },
  { method: 'Math.floor()', description: 'Округляет вниз', category: 'Math', example: 'Math.floor(4.7)', returns: 'number' },
  { method: 'Math.ceil()', description: 'Округляет вверх', category: 'Math', example: 'Math.ceil(4.1)', returns: 'number' },
  { method: 'Math.max()', description: 'Возвращает максимальное значение', category: 'Math', example: 'Math.max(1, 5, 3)', returns: 'number' },
  { method: 'Math.min()', description: 'Возвращает минимальное значение', category: 'Math', example: 'Math.min(1, 5, 3)', returns: 'number' },
  { method: 'Math.random()', description: 'Случайное число от 0 до 1', category: 'Math', example: 'Math.random()', returns: 'number' },
  { method: 'Math.abs()', description: 'Абсолютное значение', category: 'Math', example: 'Math.abs(-5)', returns: 'number' },
  { method: 'Math.pow()', description: 'Возведение в степень', category: 'Math', example: 'Math.pow(2, 3)', returns: 'number' },
  { method: 'Math.sqrt()', description: 'Квадратный корень', category: 'Math', example: 'Math.sqrt(16)', returns: 'number' },
  
  // Date методы
  { method: 'getFullYear()', description: 'Возвращает год', category: 'Date', example: 'date.getFullYear()', returns: 'number' },
  { method: 'getMonth()', description: 'Возвращает месяц (0-11)', category: 'Date', example: 'date.getMonth()', returns: 'number' },
  { method: 'getDate()', description: 'Возвращает день месяца', category: 'Date', example: 'date.getDate()', returns: 'number' },
  { method: 'getDay()', description: 'Возвращает день недели (0-6)', category: 'Date', example: 'date.getDay()', returns: 'number' },
  { method: 'getHours()', description: 'Возвращает часы', category: 'Date', example: 'date.getHours()', returns: 'number' },
  { method: 'getMinutes()', description: 'Возвращает минуты', category: 'Date', example: 'date.getMinutes()', returns: 'number' },
  { method: 'getTime()', description: 'Возвращает timestamp', category: 'Date', example: 'date.getTime()', returns: 'number' },
  { method: 'toISOString()', description: 'Преобразует в ISO строку', category: 'Date', example: 'date.toISOString()', returns: 'string' },
  
  // JSON методы
  { method: 'JSON.parse()', description: 'Парсит JSON строку', category: 'JSON', example: 'JSON.parse(\'{"a":1}\')', returns: 'object' },
  { method: 'JSON.stringify()', description: 'Преобразует в JSON строку', category: 'JSON', example: 'JSON.stringify({a:1})', returns: 'string' },
];

export default function JSMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(jsMethods.map(method => method.category)))];

  const filteredMethods = jsMethods.filter(method => {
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
              <LanguageIcon language="javascript" className={`text-4xl ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                JavaScript методы
              </h1>
            </div>
            <FavoriteButton
              toolId="js-methods"
              toolName="JavaScript Методы"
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
                      ? 'bg-yellow-600 text-white'
                      : 'bg-yellow-500 text-white'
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
          <div className="grid md:grid-cols-2 gap-4">
            {filteredMethods.map((method, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <code className={`text-lg font-mono font-bold ${
                    theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                  }`}>
                    {method.method}
                  </code>
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {method.category}
                  </span>
                </div>
                <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  {method.description}
                </p>
                <div className={`p-2 rounded mb-2 ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
                }`}>
                  <code className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
                    {method.example}
                  </code>
                </div>
                <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Возвращает: {method.returns}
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

        {/* Resources */}
        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Полезные ресурсы
          </h2>
          <div className="space-y-2">
            <a
              href="https://developer.mozilla.org/ru/docs/Web/JavaScript"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 ${
                theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              <ExternalLink className="w-4 h-4" />
              MDN Web Docs - JavaScript
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
