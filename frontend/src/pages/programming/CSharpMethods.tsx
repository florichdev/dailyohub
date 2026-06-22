import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface CSharpMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const csharpMethods: CSharpMethod[] = [
  // List методы
  { method: 'Add()', description: 'Добавляет элемент в список', category: 'List', example: 'list.Add(5)', returns: 'void' },
  { method: 'Remove()', description: 'Удаляет первое вхождение элемента', category: 'List', example: 'list.Remove(5)', returns: 'bool' },
  { method: 'Clear()', description: 'Очищает список', category: 'List', example: 'list.Clear()', returns: 'void' },
  { method: 'Contains()', description: 'Проверяет наличие элемента', category: 'List', example: 'list.Contains(5)', returns: 'bool' },
  { method: 'Count', description: 'Возвращает количество элементов', category: 'List', example: 'list.Count', returns: 'int' },
  { method: 'Sort()', description: 'Сортирует список', category: 'List', example: 'list.Sort()', returns: 'void' },
  { method: 'Reverse()', description: 'Переворачивает список', category: 'List', example: 'list.Reverse()', returns: 'void' },
  { method: 'Find()', description: 'Находит первый элемент', category: 'List', example: 'list.Find(x => x > 5)', returns: 'T' },
  { method: 'FindAll()', description: 'Находит все элементы', category: 'List', example: 'list.FindAll(x => x > 5)', returns: 'List<T>' },
  
  // String методы
  { method: 'ToUpper()', description: 'Преобразует в верхний регистр', category: 'String', example: 'str.ToUpper()', returns: 'string' },
  { method: 'ToLower()', description: 'Преобразует в нижний регистр', category: 'String', example: 'str.ToLower()', returns: 'string' },
  { method: 'Trim()', description: 'Удаляет пробелы', category: 'String', example: 'str.Trim()', returns: 'string' },
  { method: 'Split()', description: 'Разбивает строку', category: 'String', example: 'str.Split(\',\')', returns: 'string[]' },
  { method: 'Replace()', description: 'Заменяет подстроку', category: 'String', example: 'str.Replace("old", "new")', returns: 'string' },
  { method: 'Contains()', description: 'Проверяет наличие подстроки', category: 'String', example: 'str.Contains("sub")', returns: 'bool' },
  { method: 'StartsWith()', description: 'Проверяет начало строки', category: 'String', example: 'str.StartsWith("Hello")', returns: 'bool' },
  { method: 'EndsWith()', description: 'Проверяет конец строки', category: 'String', example: 'str.EndsWith("!")', returns: 'bool' },
  { method: 'Substring()', description: 'Возвращает подстроку', category: 'String', example: 'str.Substring(0, 5)', returns: 'string' },
  
  // Dictionary методы
  { method: 'Add()', description: 'Добавляет пару ключ-значение', category: 'Dictionary', example: 'dict.Add(key, value)', returns: 'void' },
  { method: 'Remove()', description: 'Удаляет элемент по ключу', category: 'Dictionary', example: 'dict.Remove(key)', returns: 'bool' },
  { method: 'ContainsKey()', description: 'Проверяет наличие ключа', category: 'Dictionary', example: 'dict.ContainsKey(key)', returns: 'bool' },
  { method: 'TryGetValue()', description: 'Пытается получить значение', category: 'Dictionary', example: 'dict.TryGetValue(key, out value)', returns: 'bool' },
  { method: 'Clear()', description: 'Очищает словарь', category: 'Dictionary', example: 'dict.Clear()', returns: 'void' },
  
  // LINQ
  { method: 'Where()', description: 'Фильтрует элементы', category: 'LINQ', example: 'list.Where(x => x > 5)', returns: 'IEnumerable<T>' },
  { method: 'Select()', description: 'Проецирует элементы', category: 'LINQ', example: 'list.Select(x => x * 2)', returns: 'IEnumerable<T>' },
  { method: 'OrderBy()', description: 'Сортирует по возрастанию', category: 'LINQ', example: 'list.OrderBy(x => x)', returns: 'IOrderedEnumerable<T>' },
  { method: 'OrderByDescending()', description: 'Сортирует по убыванию', category: 'LINQ', example: 'list.OrderByDescending(x => x)', returns: 'IOrderedEnumerable<T>' },
  { method: 'First()', description: 'Возвращает первый элемент', category: 'LINQ', example: 'list.First()', returns: 'T' },
  { method: 'Last()', description: 'Возвращает последний элемент', category: 'LINQ', example: 'list.Last()', returns: 'T' },
  { method: 'Any()', description: 'Проверяет наличие элементов', category: 'LINQ', example: 'list.Any(x => x > 5)', returns: 'bool' },
  { method: 'All()', description: 'Проверяет все элементы', category: 'LINQ', example: 'list.All(x => x > 0)', returns: 'bool' },
  { method: 'Count()', description: 'Подсчитывает элементы', category: 'LINQ', example: 'list.Count(x => x > 5)', returns: 'int' },
  { method: 'Sum()', description: 'Суммирует элементы', category: 'LINQ', example: 'list.Sum()', returns: 'number' },
  { method: 'Max()', description: 'Находит максимум', category: 'LINQ', example: 'list.Max()', returns: 'T' },
  { method: 'Min()', description: 'Находит минимум', category: 'LINQ', example: 'list.Min()', returns: 'T' },
];

export default function CSharpMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(csharpMethods.map(method => method.category)))];

  const filteredMethods = csharpMethods.filter(method => {
    const matchesSearch = method.method.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         method.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Все' || method.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Link to="/programming" className={`inline-flex items-center gap-2 mb-6 ${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
          <ArrowLeft className="w-5 h-5" />
          Назад к программированию
        </Link>

        <div className={`rounded-2xl shadow-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <LanguageIcon language="csharp" className={`text-4xl ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                C# методы
              </h1>
            </div>
            <FavoriteButton toolId="csharp-methods" toolName="C# методы" category="programming" />
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск метода..."
                className={`w-full pl-10 pr-4 py-3 rounded-xl ${theme === 'dark' ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500'}`}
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
                    ? theme === 'dark' ? 'bg-purple-600 text-white' : 'bg-purple-500 text-white'
                    : theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid gap-4">
            {filteredMethods.map((method, index) => (
              <div key={index} className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="flex items-start justify-between mb-2">
                  <code className={`text-lg font-semibold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                    {method.method}
                  </code>
                  <span className={`text-xs px-2 py-1 rounded ${theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                    {method.category}
                  </span>
                </div>
                <p className={`mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{method.description}</p>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  <div className="mb-1">
                    <span className="font-semibold">Пример: </span>
                    <code className={theme === 'dark' ? 'text-green-400' : 'text-green-600'}>{method.example}</code>
                  </div>
                  <div>
                    <span className="font-semibold">Возвращает: </span>
                    <code className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}>{method.returns}</code>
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
