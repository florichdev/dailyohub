import React, { useState } from 'react';
import { ArrowLeft, Clock, Plus, Minus, Calculator } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

interface TimeValue {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const TimeCalculator: React.FC = () => {
  const { theme } = useThemeStore();
  const [time1, setTime1] = useState<TimeValue>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [time2, setTime2] = useState<TimeValue>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [operation, setOperation] = useState<'add' | 'subtract'>('add');
  const [result, setResult] = useState<TimeValue | null>(null);

  const convertToSeconds = (time: TimeValue): number => {
    return time.days * 86400 + time.hours * 3600 + time.minutes * 60 + time.seconds;
  };

  const convertFromSeconds = (totalSeconds: number): TimeValue => {
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return { days, hours, minutes, seconds };
  };

  const calculate = () => {
    const seconds1 = convertToSeconds(time1);
    const seconds2 = convertToSeconds(time2);
    
    let resultSeconds: number;
    if (operation === 'add') {
      resultSeconds = seconds1 + seconds2;
    } else {
      resultSeconds = Math.max(0, seconds1 - seconds2);
    }
    
    setResult(convertFromSeconds(resultSeconds));
  };

  const updateTime = (
    timeType: 'time1' | 'time2',
    field: keyof TimeValue,
    value: string
  ) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    const maxValues = { days: 999, hours: 23, minutes: 59, seconds: 59 };
    
    if (field !== 'days' && numValue > maxValues[field]) return;
    
    const setter = timeType === 'time1' ? setTime1 : setTime2;
    setter(prev => ({ ...prev, [field]: numValue }));
  };

  const formatTime = (time: TimeValue): string => {
    const parts = [];
    if (time.days > 0) parts.push(`${time.days} дн.`);
    if (time.hours > 0) parts.push(`${time.hours} ч.`);
    if (time.minutes > 0) parts.push(`${time.minutes} мин.`);
    if (time.seconds > 0) parts.push(`${time.seconds} сек.`);
    
    return parts.length > 0 ? parts.join(' ') : '0 сек.';
  };

  const TimeInput: React.FC<{
    label: string;
    time: TimeValue;
    onChange: (field: keyof TimeValue, value: string) => void;
  }> = ({ label, time, onChange }) => (
    <div className={`p-4 rounded-lg border ${
      theme === 'dark' 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-200'
    }`}>
      <h3 className={`text-lg font-semibold mb-3 ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        {label}
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { key: 'days' as keyof TimeValue, label: 'Дни', max: 999 },
          { key: 'hours' as keyof TimeValue, label: 'Часы', max: 23 },
          { key: 'minutes' as keyof TimeValue, label: 'Минуты', max: 59 },
          { key: 'seconds' as keyof TimeValue, label: 'Секунды', max: 59 }
        ].map(({ key, label, max }) => (
          <div key={key}>
            <label className={`block text-sm font-medium mb-1 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {label}
            </label>
            <input
              type="number"
              min="0"
              max={max}
              value={time[key]}
              onChange={(e) => onChange(key, e.target.value)}
              className={`w-full px-3 py-2 border rounded-md text-center ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            />
          </div>
        ))}
      </div>
      <div className={`mt-3 text-sm ${
        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
      }`}>
        Итого: {formatTime(time)}
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              to="/calculators"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                  : 'bg-white hover:bg-gray-50 text-gray-700'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Назад к калькуляторам
            </Link>
          </div>

          <div className="mb-8">
            <div className="flex-1 text-center">
              <h1 className={`text-3xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Калькулятор времени
              </h1>
              <p className={`text-base ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Сложение и вычитание времени в днях, часах, минутах и секундах
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="time-calculator"
                toolName="Калькулятор времени"
                category="calculators"
              />
            </div>
          </div>

          {/* Calculator */}
          <div className="space-y-6">
            {/* Time Inputs */}
            <TimeInput
              label="Первое время"
              time={time1}
              onChange={(field, value) => updateTime('time1', field, value)}
            />

            {/* Operation Selector */}
            <div className="flex justify-center">
              <div className={`flex rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}>
                <button
                  onClick={() => setOperation('add')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-l-lg transition-colors ${
                    operation === 'add'
                      ? theme === 'dark'
                        ? 'bg-green-600 text-white'
                        : 'bg-green-500 text-white'
                      : theme === 'dark'
                        ? 'text-gray-300 hover:bg-gray-700'
                        : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Plus className="w-5 h-5" />
                  Сложить
                </button>
                <button
                  onClick={() => setOperation('subtract')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-r-lg transition-colors ${
                    operation === 'subtract'
                      ? theme === 'dark'
                        ? 'bg-red-600 text-white'
                        : 'bg-red-500 text-white'
                      : theme === 'dark'
                        ? 'text-gray-300 hover:bg-gray-700'
                        : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Minus className="w-5 h-5" />
                  Вычесть
                </button>
              </div>
            </div>

            <TimeInput
              label="Второе время"
              time={time2}
              onChange={(field, value) => updateTime('time2', field, value)}
            />

            {/* Calculate Button */}
            <div className="flex justify-center">
              <button
                onClick={calculate}
                className={`flex items-center gap-2 px-8 py-4 rounded-lg font-semibold text-lg transition-colors ${
                  theme === 'dark'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                <Calculator className="w-6 h-6" />
                Вычислить
              </button>
            </div>

            {/* Result */}
            {result && (
              <div className={`p-6 rounded-lg border-2 ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-blue-500' 
                  : 'bg-blue-50 border-blue-200'
              }`}>
                <h3 className={`text-xl font-semibold mb-3 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Результат:
                </h3>
                <div className={`text-3xl font-bold ${
                  theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                }`}>
                  {formatTime(result)}
                </div>
                <div className={`mt-3 text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Всего секунд: {convertToSeconds(result).toLocaleString()}
                </div>
              </div>
            )}
          </div>

          {/* Examples */}
          <div className={`mt-12 p-6 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h3 className={`text-lg font-semibold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Примеры использования:
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className={`p-4 rounded border ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <h4 className={`font-medium mb-2 ${
                  theme === 'dark' ? 'text-green-400' : 'text-green-600'
                }`}>
                  Сложение времени
                </h4>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  2 часа 30 минут + 1 час 45 минут = 4 часа 15 минут
                </p>
              </div>
              <div className={`p-4 rounded border ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <h4 className={`font-medium mb-2 ${
                  theme === 'dark' ? 'text-red-400' : 'text-red-600'
                }`}>
                  Вычитание времени
                </h4>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  5 часов 20 минут - 2 часа 45 минут = 2 часа 35 минут
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeCalculator;