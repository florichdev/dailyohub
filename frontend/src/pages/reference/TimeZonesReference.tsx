import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

const timeZones = [
  { city: 'Калининград', offset: 2, region: 'Калининградская область' },
  { city: 'Москва', offset: 3, region: 'Московская область' },
  { city: 'Санкт-Петербург', offset: 3, region: 'Ленинградская область' },
  { city: 'Самара', offset: 4, region: 'Самарская область' },
  { city: 'Екатеринбург', offset: 5, region: 'Свердловская область' },
  { city: 'Омск', offset: 6, region: 'Омская область' },
  { city: 'Красноярск', offset: 7, region: 'Красноярский край' },
  { city: 'Иркутск', offset: 8, region: 'Иркутская область' },
  { city: 'Якутск', offset: 9, region: 'Республика Саха (Якутия)' },
  { city: 'Владивосток', offset: 10, region: 'Приморский край' },
  { city: 'Магадан', offset: 11, region: 'Магаданская область' },
  { city: 'Камчатка', offset: 12, region: 'Камчатский край' },
];

export default function TimeZonesReference() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getTimeForZone = (offset: number) => {
    const utc = currentTime.getTime() + currentTime.getTimezoneOffset() * 60000;
    const zoneTime = new Date(utc + 3600000 * offset);
    return zoneTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const filteredZones = timeZones.filter(zone =>
    zone.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    zone.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Clock className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Часовые пояса России
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Справочник часовых поясов городов России
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="timezones-reference"
                toolName="Часовые пояса России"
                category="reference"
              />
            </div>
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
                placeholder="Поиск города или региона..."
                className={`w-full pl-10 pr-4 py-3 rounded-xl ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white placeholder-gray-400'
                    : 'bg-gray-100 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredZones.map((zone, index) => (
              <div
                key={index}
                className={`p-5 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className={`text-lg font-bold mb-1 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {zone.city}
                    </div>
                    <div className={`text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {zone.region}
                    </div>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                  }`}>
                    UTC+{zone.offset}
                  </div>
                </div>
                <div className={`text-2xl font-mono font-bold ${
                  theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                }`}>
                  {getTimeForZone(zone.offset)}
                </div>
              </div>
            ))}
          </div>

          {filteredZones.length === 0 && (
            <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Города не найдены
            </div>
          )}
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            О часовых поясах России
          </h2>
          <div className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <p>• В России 11 часовых поясов - от UTC+2 до UTC+12</p>
            <p>• Самая большая разница во времени - 10 часов</p>
            <p>• Переход на летнее время отменен с 2014 года</p>
            <p>• Московское время (МСК) - UTC+3</p>
          </div>
        </div>
      </div>
    </div>
  );
}
