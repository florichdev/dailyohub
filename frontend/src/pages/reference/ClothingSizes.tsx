import { useState } from 'react';
import { ArrowLeft, Shirt } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

const menSizes = [
  { ru: '44', int: 'XS', eu: '38', us: '34', chest: '86-89', waist: '72-75' },
  { ru: '46', int: 'S', eu: '40', us: '36', chest: '90-93', waist: '76-79' },
  { ru: '48', int: 'M', eu: '42', us: '38', chest: '94-97', waist: '80-83' },
  { ru: '50', int: 'L', eu: '44', us: '40', chest: '98-101', waist: '84-87' },
  { ru: '52', int: 'XL', eu: '46', us: '42', chest: '102-105', waist: '88-91' },
  { ru: '54', int: 'XXL', eu: '48', us: '44', chest: '106-109', waist: '92-95' },
  { ru: '56', int: '3XL', eu: '50', us: '46', chest: '110-113', waist: '96-99' },
];

const womenSizes = [
  { ru: '40', int: 'XS', eu: '34', us: '2', chest: '78-81', waist: '60-63', hips: '86-89' },
  { ru: '42', int: 'S', eu: '36', us: '4', chest: '82-85', waist: '64-67', hips: '90-93' },
  { ru: '44', int: 'S', eu: '38', us: '6', chest: '86-89', waist: '68-71', hips: '94-97' },
  { ru: '46', int: 'M', eu: '40', us: '8', chest: '90-93', waist: '72-75', hips: '98-101' },
  { ru: '48', int: 'L', eu: '42', us: '10', chest: '94-97', waist: '76-79', hips: '102-105' },
  { ru: '50', int: 'XL', eu: '44', us: '12', chest: '98-101', waist: '80-83', hips: '106-109' },
  { ru: '52', int: 'XXL', eu: '46', us: '14', chest: '102-105', waist: '84-87', hips: '110-113' },
];

export default function ClothingSizes() {
  const { theme } = useThemeStore();
  const [gender, setGender] = useState<'men' | 'women'>('men');

  const sizes = gender === 'men' ? menSizes : womenSizes;

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Link
          to="/reference"
          className={`inline-flex items-center gap-2 mb-6 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          Назад к справочникам
        </Link>

        <div className={`rounded-2xl shadow-xl p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="mb-6">
            <div className="text-center flex-1">
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Shirt className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Размеры одежды
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Таблицы соответствия размеров одежды
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="clothing-sizes"
                toolName="Размеры одежды"
                category="reference"
              />
            </div>
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setGender('men')}
              className={`flex-1 py-3 rounded-xl font-semibold transition-colors ${
                gender === 'men'
                  ? theme === 'dark'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-500 text-white'
                  : theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Мужские
            </button>
            <button
              onClick={() => setGender('women')}
              className={`flex-1 py-3 rounded-xl font-semibold transition-colors ${
                gender === 'women'
                  ? theme === 'dark'
                    ? 'bg-pink-600 text-white'
                    : 'bg-pink-500 text-white'
                  : theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Женские
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}>
                  <th className={`p-3 text-left ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>RU</th>
                  <th className={`p-3 text-left ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>INT</th>
                  <th className={`p-3 text-left ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>EU</th>
                  <th className={`p-3 text-left ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>US</th>
                  <th className={`p-3 text-left ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Грудь (см)</th>
                  <th className={`p-3 text-left ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Талия (см)</th>
                  {gender === 'women' && (
                    <th className={`p-3 text-left ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Бедра (см)</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {sizes.map((size, index) => (
                  <tr
                    key={index}
                    className={`border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}
                  >
                    <td className={`p-3 font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {size.ru}
                    </td>
                    <td className={`p-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{size.int}</td>
                    <td className={`p-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{size.eu}</td>
                    <td className={`p-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{size.us}</td>
                    <td className={`p-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{size.chest}</td>
                    <td className={`p-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{size.waist}</td>
                    {gender === 'women' && (
                      <td className={`p-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {'hips' in size ? (size as any).hips : '-'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Как измерить
          </h2>
          <ul className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <li>• <strong>Грудь:</strong> измеряйте по самой широкой части груди</li>
            <li>• <strong>Талия:</strong> измеряйте в самом узком месте</li>
            {gender === 'women' && <li>• <strong>Бедра:</strong> измеряйте по самой широкой части</li>}
            <li>• Используйте сантиметровую ленту, не затягивая туго</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
