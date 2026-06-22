import { useState } from 'react';
import { ArrowLeft, HardDrive } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

const units = ['Байт', 'КБ', 'МБ', 'ГБ', 'ТБ', 'ПБ'];
const multipliers = [1, 1024, 1024 ** 2, 1024 ** 3, 1024 ** 4, 1024 ** 5];

export default function FileSizeConverter() {
  const { theme } = useThemeStore();
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState(2); // МБ
  const [toUnit, setToUnit] = useState(3); // ГБ

  const convert = () => {
    const num = parseFloat(value) || 0;
    const bytes = num * multipliers[fromUnit];
    const result = bytes / multipliers[toUnit];
    return result.toFixed(6).replace(/\.?0+$/, '');
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link
          to="/files"
          className={`inline-flex items-center gap-2 mb-6 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          Назад к файловым инструментам
        </Link>

        <div className={`rounded-2xl shadow-xl p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="mb-8">
            <div className="text-center flex-1">
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <HardDrive className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Конвертер размеров файлов
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Преобразование между единицами измерения размера файлов
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="file-size-converter"
                toolName="Конвертер размеров файлов"
                category="files"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Значение
              </label>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl text-lg ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className={`block mb-2 text-sm font-medium ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Из
                </label>
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(Number(e.target.value))}
                  className={`w-full px-4 py-3 rounded-xl ${
                    theme === 'dark'
                      ? 'bg-gray-700 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {units.map((unit, index) => (
                    <option key={index} value={index}>{unit}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-2 text-sm font-medium ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  В
                </label>
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(Number(e.target.value))}
                  className={`w-full px-4 py-3 rounded-xl ${
                    theme === 'dark'
                      ? 'bg-gray-700 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {units.map((unit, index) => (
                    <option key={index} value={index}>{unit}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className={`p-6 rounded-xl ${
              theme === 'dark' ? 'bg-blue-900/20 border-2 border-blue-700' : 'bg-blue-50 border-2 border-blue-200'
            }`}>
              <div className={`text-sm mb-2 ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                Результат:
              </div>
              <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {convert()} {units[toUnit]}
              </div>
            </div>
          </div>
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Справочная информация
          </h2>
          <div className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <p>• 1 КБ = 1024 Байт</p>
            <p>• 1 МБ = 1024 КБ = 1,048,576 Байт</p>
            <p>• 1 ГБ = 1024 МБ = 1,073,741,824 Байт</p>
            <p>• 1 ТБ = 1024 ГБ = 1,099,511,627,776 Байт</p>
          </div>
        </div>
      </div>
    </div>
  );
}
