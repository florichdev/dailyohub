import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowUpDown, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

interface PressureUnit {
  id: string;
  name: string;
  symbol: string;
  toPascal: number; // коэффициент для перевода в паскали
  category: string;
}

const pressureUnits: PressureUnit[] = [
  // Основные единицы
  { id: 'pa', name: 'Паскаль', symbol: 'Па', toPascal: 1, category: 'Основные' },
  { id: 'kpa', name: 'Килопаскаль', symbol: 'кПа', toPascal: 1000, category: 'Основные' },
  { id: 'mpa', name: 'Мегапаскаль', symbol: 'МПа', toPascal: 1000000, category: 'Основные' },
  { id: 'bar', name: 'Бар', symbol: 'бар', toPascal: 100000, category: 'Основные' },
  { id: 'mbar', name: 'Миллибар', symbol: 'мбар', toPascal: 100, category: 'Основные' },
  
  // Атмосферные единицы
  { id: 'atm', name: 'Атмосфера техническая', symbol: 'ат', toPascal: 98066.5, category: 'Атмосферные' },
  { id: 'atm_phys', name: 'Атмосфера физическая', symbol: 'атм', toPascal: 101325, category: 'Атмосферные' },
  { id: 'mmhg', name: 'Миллиметр ртутного столба', symbol: 'мм рт. ст.', toPascal: 133.322, category: 'Атмосферные' },
  { id: 'torr', name: 'Торр', symbol: 'торр', toPascal: 133.322, category: 'Атмосферные' },
  
  // Другие единицы
  { id: 'psi', name: 'Фунт на квадратный дюйм', symbol: 'psi', toPascal: 6894.76, category: 'Другие' },
  { id: 'mmh2o', name: 'Миллиметр водяного столба', symbol: 'мм вод. ст.', toPascal: 9.80665, category: 'Другие' },
  { id: 'inh2o', name: 'Дюйм водяного столба', symbol: 'дюйм вод. ст.', toPascal: 249.089, category: 'Другие' }
];

const PressureConverter: React.FC = () => {
  const { theme } = useThemeStore();
  const [fromUnit, setFromUnit] = useState('bar');
  const [toUnit, setToUnit] = useState('psi');
  const [fromValue, setFromValue] = useState('1');
  const [toValue, setToValue] = useState('');

  const convert = () => {
    const value = parseFloat(fromValue);
    if (isNaN(value)) {
      setToValue('');
      return;
    }

    const fromUnitData = pressureUnits.find(u => u.id === fromUnit);
    const toUnitData = pressureUnits.find(u => u.id === toUnit);

    if (!fromUnitData || !toUnitData) return;

    // Переводим в паскали, затем в целевую единицу
    const pascals = value * fromUnitData.toPascal;
    const result = pascals / toUnitData.toPascal;

    setToValue(result.toFixed(6).replace(/\.?0+$/, ''));
  };

  useEffect(() => {
    convert();
  }, [fromValue, fromUnit, toUnit]);

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setFromValue(toValue || '0');
  };

  const getUnitsByCategory = () => {
    const categories: { [key: string]: PressureUnit[] } = {};
    pressureUnits.forEach(unit => {
      if (!categories[unit.category]) {
        categories[unit.category] = [];
      }
      categories[unit.category].push(unit);
    });
    return categories;
  };

  const pressureExamples = [
    { name: 'Атмосферное давление на уровне моря', value: '1 атм = 101.325 кПа = 760 мм рт. ст.' },
    { name: 'Давление в автомобильных шинах', value: '2-2.5 бар = 29-36 psi' },
    { name: 'Артериальное давление человека', value: '120/80 мм рт. ст. = 16/10.7 кПа' },
    { name: 'Давление в газовых баллонах', value: '150-200 бар = 15-20 МПа' }
  ];

  return (
    <div className={`min-h-screen ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              to="/converters"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                  : 'bg-white hover:bg-gray-50 text-gray-700'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Назад к конвертерам
            </Link>
          </div>

          <div className="mb-8">
            <div className="text-center flex-1">
              <h1 className={`text-3xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Конвертер давления
              </h1>
              <p className={`text-base ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Перевод между различными единицами измерения давления
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="pressure-converter"
                toolName="Конвертер давления"
                category="converters"
              />
            </div>
          </div>

          {/* Converter */}
          <div className={`p-6 rounded-xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className="grid md:grid-cols-2 gap-6">
              {/* From */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Из:
                </label>
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg mb-3 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
                >
                  {Object.entries(getUnitsByCategory()).map(([category, units]) => (
                    <optgroup key={category} label={category}>
                      {units.map(unit => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name} ({unit.symbol})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <input
                  type="number"
                  value={fromValue}
                  onChange={(e) => setFromValue(e.target.value)}
                  placeholder="Введите значение"
                  className={`w-full px-4 py-3 border rounded-lg text-lg ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
                />
              </div>

              {/* Swap button */}
              <div className="flex items-center justify-center md:col-span-2">
                <button
                  onClick={swapUnits}
                  className={`p-3 rounded-full transition-colors ${
                    theme === 'dark'
                      ? 'bg-purple-600 hover:bg-purple-700 text-white'
                      : 'bg-purple-500 hover:bg-purple-600 text-white'
                  }`}
                  title="Поменять местами"
                >
                  <ArrowUpDown className="w-5 h-5" />
                </button>
              </div>

              {/* To */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  В:
                </label>
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg mb-3 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
                >
                  {Object.entries(getUnitsByCategory()).map(([category, units]) => (
                    <optgroup key={category} label={category}>
                      {units.map(unit => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name} ({unit.symbol})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <div className={`w-full px-4 py-3 border rounded-lg text-lg font-semibold ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-purple-400'
                    : 'bg-gray-50 border-gray-300 text-purple-600'
                }`}>
                  {toValue || '0'}
                </div>
              </div>
            </div>
          </div>

          {/* Quick conversions */}
          <div className={`mt-8 p-6 rounded-xl ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h3 className={`text-lg font-semibold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Быстрые преобразования:
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { from: 'bar', to: 'psi', label: '1 бар = 14.5 psi' },
                { from: 'atm_phys', to: 'mmhg', label: '1 атм = 760 мм рт. ст.' },
                { from: 'kpa', to: 'mmhg', label: '1 кПа = 7.5 мм рт. ст.' },
                { from: 'psi', to: 'kpa', label: '1 psi = 6.9 кПа' },
                { from: 'bar', to: 'atm_phys', label: '1 бар = 0.987 атм' },
                { from: 'mpa', to: 'bar', label: '1 МПа = 10 бар' }
              ].map((conversion, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setFromUnit(conversion.from);
                    setToUnit(conversion.to);
                    setFromValue('1');
                  }}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    theme === 'dark'
                      ? 'border-gray-700 hover:bg-gray-700 text-gray-300'
                      : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="text-sm font-medium">{conversion.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Examples */}
          <div className={`mt-8 p-6 rounded-xl ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className="flex items-center gap-2 mb-4">
              <Info className={`w-5 h-5 ${
                theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
              }`} />
              <h3 className={`text-lg font-semibold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Примеры давления в жизни:
              </h3>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {pressureExamples.map((example, index) => (
                <div key={index} className={`p-4 rounded-lg border ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <h4 className={`font-medium mb-2 ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {example.name}
                  </h4>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {example.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Units info */}
          <div className={`mt-8 p-6 rounded-xl ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h3 className={`text-lg font-semibold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Справка по единицам:
            </h3>
            <div className="space-y-4">
              {Object.entries(getUnitsByCategory()).map(([category, units]) => (
                <div key={category}>
                  <h4 className={`font-medium mb-2 ${
                    theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                  }`}>
                    {category}
                  </h4>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {units.map(unit => (
                      <div key={unit.id} className={`text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        <span className="font-medium">{unit.symbol}</span> - {unit.name}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PressureConverter;