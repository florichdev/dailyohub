import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface PhpMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const phpMethods: PhpMethod[] = [
  // Array методы
  { method: 'array_push()', description: 'Добавляет элементы в конец массива', category: 'Array', example: 'array_push($arr, "value")', returns: 'int' },
  { method: 'array_pop()', description: 'Удаляет последний элемент массива', category: 'Array', example: 'array_pop($arr)', returns: 'mixed' },
  { method: 'array_shift()', description: 'Удаляет первый элемент массива', category: 'Array', example: 'array_shift($arr)', returns: 'mixed' },
  { method: 'array_unshift()', description: 'Добавляет элементы в начало массива', category: 'Array', example: 'array_unshift($arr, "value")', returns: 'int' },
  { method: 'count()', description: 'Подсчитывает количество элементов', category: 'Array', example: 'count($arr)', returns: 'int' },
  { method: 'array_merge()', description: 'Объединяет массивы', category: 'Array', example: 'array_merge($arr1, $arr2)', returns: 'array' },
  { method: 'array_filter()', description: 'Фильтрует массив', category: 'Array', example: 'array_filter($arr, $callback)', returns: 'array' },
  { method: 'array_map()', description: 'Применяет функцию к элементам', category: 'Array', example: 'array_map($callback, $arr)', returns: 'array' },
  { method: 'in_array()', description: 'Проверяет наличие элемента', category: 'Array', example: 'in_array("value", $arr)', returns: 'bool' },
  { method: 'array_keys()', description: 'Возвращает ключи массива', category: 'Array', example: 'array_keys($arr)', returns: 'array' },
  
  // String методы
  { method: 'strlen()', description: 'Возвращает длину строки', category: 'String', example: 'strlen($str)', returns: 'int' },
  { method: 'substr()', description: 'Возвращает подстроку', category: 'String', example: 'substr($str, 0, 5)', returns: 'string' },
  { method: 'str_replace()', description: 'Заменяет подстроку', category: 'String', example: 'str_replace("old", "new", $str)', returns: 'string' },
  { method: 'strtoupper()', description: 'Преобразует в верхний регистр', category: 'String', example: 'strtoupper($str)', returns: 'string' },
  { method: 'strtolower()', description: 'Преобразует в нижний регистр', category: 'String', example: 'strtolower($str)', returns: 'string' },
  { method: 'trim()', description: 'Удаляет пробелы', category: 'String', example: 'trim($str)', returns: 'string' },
  { method: 'explode()', description: 'Разбивает строку в массив', category: 'String', example: 'explode(",", $str)', returns: 'array' },
  { method: 'implode()', description: 'Объединяет массив в строку', category: 'String', example: 'implode(",", $arr)', returns: 'string' },
  { method: 'strpos()', description: 'Находит позицию подстроки', category: 'String', example: 'strpos($str, "sub")', returns: 'int|false' },
  
  // File методы
  { method: 'file_get_contents()', description: 'Читает файл в строку', category: 'File', example: 'file_get_contents("file.txt")', returns: 'string|false' },
  { method: 'file_put_contents()', description: 'Записывает данные в файл', category: 'File', example: 'file_put_contents("file.txt", $data)', returns: 'int|false' },
  { method: 'fopen()', description: 'Открывает файл', category: 'File', example: 'fopen("file.txt", "r")', returns: 'resource|false' },
  { method: 'fclose()', description: 'Закрывает файл', category: 'File', example: 'fclose($handle)', returns: 'bool' },
  { method: 'file_exists()', description: 'Проверяет существование файла', category: 'File', example: 'file_exists("file.txt")', returns: 'bool' },
  
  // Date методы
  { method: 'date()', description: 'Форматирует дату', category: 'Date', example: 'date("Y-m-d")', returns: 'string' },
  { method: 'time()', description: 'Возвращает текущую метку времени', category: 'Date', example: 'time()', returns: 'int' },
  { method: 'strtotime()', description: 'Преобразует строку в метку времени', category: 'Date', example: 'strtotime("2024-01-01")', returns: 'int|false' },
  { method: 'mktime()', description: 'Создает метку времени', category: 'Date', example: 'mktime(0, 0, 0, 1, 1, 2024)', returns: 'int|false' },
];

export default function PhpMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(phpMethods.map(method => method.category)))];

  const filteredMethods = phpMethods.filter(method => {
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
              <LanguageIcon language="php" className={`text-4xl ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                PHP методы
              </h1>
            </div>
            <FavoriteButton
              toolId="php-methods"
              toolName="PHP методы"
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
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-500 text-white'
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
                    theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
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
