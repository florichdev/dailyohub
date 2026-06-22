import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import LanguageIcon from '@/components/LanguageIcon';

interface PythonMethod {
  method: string;
  description: string;
  category: string;
  example: string;
  returns: string;
}

const pythonMethods: PythonMethod[] = [
  // List методы
  { method: 'append()', description: 'Добавляет элемент в конец списка', category: 'List', example: 'list.append(5)', returns: 'None' },
  { method: 'extend()', description: 'Расширяет список элементами другого списка', category: 'List', example: 'list.extend([1,2,3])', returns: 'None' },
  { method: 'insert()', description: 'Вставляет элемент по индексу', category: 'List', example: 'list.insert(0, "first")', returns: 'None' },
  { method: 'remove()', description: 'Удаляет первое вхождение элемента', category: 'List', example: 'list.remove(5)', returns: 'None' },
  { method: 'pop()', description: 'Удаляет и возвращает элемент по индексу', category: 'List', example: 'list.pop(0)', returns: 'элемент' },
  { method: 'clear()', description: 'Очищает список', category: 'List', example: 'list.clear()', returns: 'None' },
  { method: 'index()', description: 'Возвращает индекс первого вхождения', category: 'List', example: 'list.index(5)', returns: 'int' },
  { method: 'count()', description: 'Подсчитывает количество вхождений', category: 'List', example: 'list.count(5)', returns: 'int' },
  { method: 'sort()', description: 'Сортирует список', category: 'List', example: 'list.sort()', returns: 'None' },
  { method: 'reverse()', description: 'Переворачивает список', category: 'List', example: 'list.reverse()', returns: 'None' },
  { method: 'copy()', description: 'Создает копию списка', category: 'List', example: 'list.copy()', returns: 'list' },
  
  // String методы
  { method: 'upper()', description: 'Преобразует в верхний регистр', category: 'String', example: 'str.upper()', returns: 'str' },
  { method: 'lower()', description: 'Преобразует в нижний регистр', category: 'String', example: 'str.lower()', returns: 'str' },
  { method: 'capitalize()', description: 'Делает первую букву заглавной', category: 'String', example: 'str.capitalize()', returns: 'str' },
  { method: 'title()', description: 'Делает заглавной первую букву каждого слова', category: 'String', example: 'str.title()', returns: 'str' },
  { method: 'strip()', description: 'Удаляет пробелы с начала и конца', category: 'String', example: 'str.strip()', returns: 'str' },
  { method: 'split()', description: 'Разбивает строку на список', category: 'String', example: 'str.split(",")', returns: 'list' },
  { method: 'join()', description: 'Объединяет элементы в строку', category: 'String', example: '",".join(list)', returns: 'str' },
  { method: 'replace()', description: 'Заменяет подстроку', category: 'String', example: 'str.replace("old", "new")', returns: 'str' },
  { method: 'find()', description: 'Находит индекс подстроки', category: 'String', example: 'str.find("sub")', returns: 'int | -1' },
  { method: 'startswith()', description: 'Проверяет начало строки', category: 'String', example: 'str.startswith("Hello")', returns: 'bool' },
  { method: 'endswith()', description: 'Проверяет конец строки', category: 'String', example: 'str.endswith("!")', returns: 'bool' },
  { method: 'isdigit()', description: 'Проверяет, состоит ли из цифр', category: 'String', example: 'str.isdigit()', returns: 'bool' },
  { method: 'isalpha()', description: 'Проверяет, состоит ли из букв', category: 'String', example: 'str.isalpha()', returns: 'bool' },
  
  // Dict методы
  { method: 'keys()', description: 'Возвращает ключи словаря', category: 'Dict', example: 'dict.keys()', returns: 'dict_keys' },
  { method: 'values()', description: 'Возвращает значения словаря', category: 'Dict', example: 'dict.values()', returns: 'dict_values' },
  { method: 'items()', description: 'Возвращает пары ключ-значение', category: 'Dict', example: 'dict.items()', returns: 'dict_items' },
  { method: 'get()', description: 'Получает значение по ключу', category: 'Dict', example: 'dict.get("key", default)', returns: 'value' },
  { method: 'pop()', description: 'Удаляет и возвращает значение', category: 'Dict', example: 'dict.pop("key")', returns: 'value' },
  { method: 'update()', description: 'Обновляет словарь', category: 'Dict', example: 'dict.update({"a": 1})', returns: 'None' },
  { method: 'clear()', description: 'Очищает словарь', category: 'Dict', example: 'dict.clear()', returns: 'None' },
  
  // Set методы
  { method: 'add()', description: 'Добавляет элемент в множество', category: 'Set', example: 'set.add(5)', returns: 'None' },
  { method: 'remove()', description: 'Удаляет элемент', category: 'Set', example: 'set.remove(5)', returns: 'None' },
  { method: 'discard()', description: 'Удаляет элемент без ошибки', category: 'Set', example: 'set.discard(5)', returns: 'None' },
  { method: 'union()', description: 'Объединение множеств', category: 'Set', example: 'set1.union(set2)', returns: 'set' },
  { method: 'intersection()', description: 'Пересечение множеств', category: 'Set', example: 'set1.intersection(set2)', returns: 'set' },
  { method: 'difference()', description: 'Разность множеств', category: 'Set', example: 'set1.difference(set2)', returns: 'set' },
  
  // Built-in функции
  { method: 'len()', description: 'Возвращает длину объекта', category: 'Built-in', example: 'len(list)', returns: 'int' },
  { method: 'type()', description: 'Возвращает тип объекта', category: 'Built-in', example: 'type(obj)', returns: 'type' },
  { method: 'range()', description: 'Создает последовательность чисел', category: 'Built-in', example: 'range(0, 10)', returns: 'range' },
  { method: 'enumerate()', description: 'Добавляет счетчик к итерируемому объекту', category: 'Built-in', example: 'enumerate(list)', returns: 'enumerate' },
  { method: 'zip()', description: 'Объединяет итерируемые объекты', category: 'Built-in', example: 'zip(list1, list2)', returns: 'zip' },
  { method: 'map()', description: 'Применяет функцию к каждому элементу', category: 'Built-in', example: 'map(func, list)', returns: 'map' },
  { method: 'filter()', description: 'Фильтрует элементы', category: 'Built-in', example: 'filter(func, list)', returns: 'filter' },
  { method: 'sorted()', description: 'Возвращает отсортированный список', category: 'Built-in', example: 'sorted(list)', returns: 'list' },
  { method: 'sum()', description: 'Суммирует элементы', category: 'Built-in', example: 'sum(list)', returns: 'number' },
  { method: 'max()', description: 'Возвращает максимальный элемент', category: 'Built-in', example: 'max(list)', returns: 'element' },
  { method: 'min()', description: 'Возвращает минимальный элемент', category: 'Built-in', example: 'min(list)', returns: 'element' },
  { method: 'abs()', description: 'Абсолютное значение', category: 'Built-in', example: 'abs(-5)', returns: 'number' },
  { method: 'round()', description: 'Округляет число', category: 'Built-in', example: 'round(3.14, 1)', returns: 'number' },
];

export default function PythonMethods() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const categories = ['Все', ...Array.from(new Set(pythonMethods.map(method => method.category)))];

  const filteredMethods = pythonMethods.filter(method => {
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
              <LanguageIcon language="python" className={`text-4xl ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              <h1 className={`text-3xl font-bold whitespace-nowrap ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Python методы
              </h1>
            </div>
            <FavoriteButton
              toolId="python-methods"
              toolName="Python методы"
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
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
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
                      theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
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
