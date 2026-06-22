import React, { useState, useEffect } from 'react';
import { ArrowLeft, Moon, Clock, Sun, Lightbulb, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

interface SleepCycle {
  bedtime: string;
  wakeTime: string;
  cycles: number;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
}

const SleepCalculator: React.FC = () => {
  const { theme } = useThemeStore();
  const [mode, setMode] = useState<'bedtime' | 'waketime'>('waketime');
  const [targetTime, setTargetTime] = useState('07:00');
  const [sleepCycles, setSleepCycles] = useState<SleepCycle[]>([]);
  const [age, setAge] = useState(25);
  const [sleepDuration, setSleepDuration] = useState(8);

  // Средняя продолжительность цикла сна - 90 минут
  const CYCLE_DURATION = 90;
  const FALL_ASLEEP_TIME = 15; // время засыпания в минутах

  const calculateSleepTimes = () => {
    const cycles: SleepCycle[] = [];
    const [hours, minutes] = targetTime.split(':').map(Number);
    const targetMinutes = hours * 60 + minutes;

    if (mode === 'waketime') {
      // Рассчитываем время отхода ко сну для заданного времени пробуждения
      for (let cycleCount = 4; cycleCount <= 6; cycleCount++) {
        const sleepMinutes = cycleCount * CYCLE_DURATION + FALL_ASLEEP_TIME;
        const bedtimeMinutes = (targetMinutes - sleepMinutes + 24 * 60) % (24 * 60);
        
        const bedtimeHours = Math.floor(bedtimeMinutes / 60);
        const bedtimeMins = bedtimeMinutes % 60;
        
        const quality = getQualityByCycles(cycleCount);
        
        cycles.push({
          bedtime: `${bedtimeHours.toString().padStart(2, '0')}:${bedtimeMins.toString().padStart(2, '0')}`,
          wakeTime: targetTime,
          cycles: cycleCount,
          quality
        });
      }
    } else {
      // Рассчитываем время пробуждения для заданного времени отхода ко сну
      for (let cycleCount = 4; cycleCount <= 6; cycleCount++) {
        const sleepMinutes = cycleCount * CYCLE_DURATION;
        const wakeMinutes = (targetMinutes + sleepMinutes + FALL_ASLEEP_TIME) % (24 * 60);
        
        const wakeHours = Math.floor(wakeMinutes / 60);
        const wakeMins = wakeMinutes % 60;
        
        const quality = getQualityByCycles(cycleCount);
        
        cycles.push({
          bedtime: targetTime,
          wakeTime: `${wakeHours.toString().padStart(2, '0')}:${wakeMins.toString().padStart(2, '0')}`,
          cycles: cycleCount,
          quality
        });
      }
    }

    setSleepCycles(cycles);
  };

  const getQualityByCycles = (cycles: number): 'excellent' | 'good' | 'fair' | 'poor' => {
    if (cycles === 5) return 'excellent';
    if (cycles === 6) return 'good';
    if (cycles === 4) return 'fair';
    return 'poor';
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return theme === 'dark' ? 'text-green-400' : 'text-green-600';
      case 'good': return theme === 'dark' ? 'text-blue-400' : 'text-blue-600';
      case 'fair': return theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600';
      case 'poor': return theme === 'dark' ? 'text-red-400' : 'text-red-600';
      default: return theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
    }
  };

  const getQualityText = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'Отлично';
      case 'good': return 'Хорошо';
      case 'fair': return 'Удовлетворительно';
      case 'poor': return 'Плохо';
      default: return '';
    }
  };

  const getRecommendedSleep = (age: number): { min: number; max: number } => {
    if (age <= 17) return { min: 8, max: 10 };
    if (age <= 25) return { min: 7, max: 9 };
    if (age <= 64) return { min: 7, max: 9 };
    return { min: 7, max: 8 };
  };

  useEffect(() => {
    calculateSleepTimes();
  }, [mode, targetTime]);

  const sleepTips = [
    {
      icon: <Moon className="w-5 h-5" />,
      title: "Регулярность",
      text: "Ложитесь спать и просыпайтесь в одно и то же время каждый день"
    },
    {
      icon: <Sun className="w-5 h-5" />,
      title: "Свет",
      text: "Избегайте яркого света за 2 часа до сна, используйте тёмные шторы"
    },
    {
      icon: <Lightbulb className="w-5 h-5" />,
      title: "Экраны",
      text: "Не используйте телефон и компьютер за час до сна"
    },
    {
      icon: <AlertCircle className="w-5 h-5" />,
      title: "Кофеин",
      text: "Не употребляйте кофеин за 6 часов до сна"
    }
  ];

  const recommended = getRecommendedSleep(age);

  return (
    <div className={`min-h-screen ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              to="/health"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                  : 'bg-white hover:bg-gray-50 text-gray-700'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Назад к здоровью
            </Link>
          </div>

          <div className="mb-8">
            <div className="text-center flex-1">
              <h1 className={`text-3xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Калькулятор сна
              </h1>
              <p className={`text-base ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Рассчитайте оптимальное время сна на основе циклов сна
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="sleep-calculator"
                toolName="Калькулятор сна"
                category="health"
              />
            </div>
          </div>

          {/* Settings */}
          <div className={`p-6 rounded-xl shadow-lg mb-8 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className="grid md:grid-cols-3 gap-6">
              {/* Mode selector */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Режим расчёта:
                </label>
                <div className="flex rounded-lg border overflow-hidden">
                  <button
                    onClick={() => setMode('waketime')}
                    className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                      mode === 'waketime'
                        ? theme === 'dark'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-indigo-500 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Время пробуждения
                  </button>
                  <button
                    onClick={() => setMode('bedtime')}
                    className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                      mode === 'bedtime'
                        ? theme === 'dark'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-indigo-500 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Время отхода ко сну
                  </button>
                </div>
              </div>

              {/* Time input */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {mode === 'waketime' ? 'Время пробуждения:' : 'Время отхода ко сну:'}
                </label>
                <input
                  type="time"
                  value={targetTime}
                  onChange={(e) => setTargetTime(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                />
              </div>

              {/* Age input */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Возраст:
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 25)}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                />
              </div>
            </div>

            {/* Recommendation */}
            <div className={`mt-4 p-4 rounded-lg ${
              theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
            }`}>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Рекомендуемая продолжительность сна для вашего возраста: {recommended.min}-{recommended.max} часов
              </p>
            </div>
          </div>

          {/* Results */}
          <div className={`p-6 rounded-xl shadow-lg mb-8 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h3 className={`text-xl font-semibold mb-6 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Рекомендуемые варианты:
            </h3>
            
            <div className="space-y-4">
              {sleepCycles.map((cycle, index) => (
                <div key={index} className={`p-4 rounded-lg border ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Clock className={`w-5 h-5 ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`} />
                      <div>
                        <div className={`font-medium ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {mode === 'waketime' 
                            ? `Ложиться: ${cycle.bedtime} → Просыпаться: ${cycle.wakeTime}`
                            : `Ложиться: ${cycle.bedtime} → Просыпаться: ${cycle.wakeTime}`
                          }
                        </div>
                        <div className={`text-sm ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {cycle.cycles} циклов сна ({(cycle.cycles * 1.5).toFixed(1)} часов)
                        </div>
                      </div>
                    </div>
                    <div className={`font-medium ${getQualityColor(cycle.quality)}`}>
                      {getQualityText(cycle.quality)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={`mt-6 p-4 rounded-lg ${
              theme === 'dark' ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'
            }`}>
              <div className="flex items-start gap-3">
                <Lightbulb className={`w-5 h-5 mt-0.5 ${
                  theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                }`} />
                <div>
                  <h4 className={`font-medium mb-1 ${
                    theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                  }`}>
                    Как это работает?
                  </h4>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-blue-300' : 'text-blue-700'
                  }`}>
                    Сон состоит из циклов по ~90 минут. Просыпаясь в конце цикла, вы чувствуете себя бодрее. 
                    Добавлено 15 минут на засыпание.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sleep tips */}
          <div className={`p-6 rounded-xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h3 className={`text-xl font-semibold mb-6 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Советы для здорового сна:
            </h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              {sleepTips.map((tip, index) => (
                <div key={index} className={`p-4 rounded-lg border ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`${
                      theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                    }`}>
                      {tip.icon}
                    </div>
                    <div>
                      <h4 className={`font-medium mb-1 ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        {tip.title}
                      </h4>
                      <p className={`text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {tip.text}
                      </p>
                    </div>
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

export default SleepCalculator;