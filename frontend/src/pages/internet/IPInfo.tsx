import { useState, useEffect } from 'react';
import { ArrowLeft, Globe, MapPin, Wifi, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

interface IPInfoData {
  ip: string;
  city: string;
  region: string;
  country: string;
  timezone: string;
  isp: string;
  org: string;
}

export default function IPInfo() {
  const { theme } = useThemeStore();
  const [ipInfo, setIpInfo] = useState<IPInfoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIPInfo = async () => {
      try {
        setLoading(true);
        setError(null);

        // Сначала получаем IP через Sypex Geo
        const sypexResponse = await fetch('https://api.sypexgeo.net/json/');
        const sypexData = await sypexResponse.json();

        if (!sypexData.ip) {
          throw new Error('Не удалось получить информацию об IP');
        }

        // Затем получаем информацию о провайдере через ip-api.com (без ограничений для некоммерческого использования)
        let ispInfo = 'Не определен';
        let orgInfo = '';
        
        try {
          const ipApiResponse = await fetch(`https://ip-api.com/json/${sypexData.ip}?fields=status,isp,org,as`);
          const ipApiData = await ipApiResponse.json();
          
          if (ipApiData.status === 'success') {
            ispInfo = ipApiData.isp || ipApiData.org || ipApiData.as || 'Не определен';
            orgInfo = ipApiData.org || '';
          }
        } catch (ispErr) {
          console.log('Could not fetch ISP info:', ispErr);
          // Продолжаем без информации о провайдере
        }

        setIpInfo({
          ip: sypexData.ip || 'Не определен',
          city: sypexData.city?.name_ru || sypexData.city?.name_en || 'Не определен',
          region: sypexData.region?.name_ru || sypexData.region?.name_en || '',
          country: sypexData.country?.name_ru || sypexData.country?.name_en || 'Не определена',
          timezone: sypexData.city?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          isp: ispInfo,
          org: orgInfo
        });
      } catch (err) {
        console.error('Error fetching IP info:', err);
        
        // Запасной вариант - используем только ip-api.com
        try {
          const response = await fetch('https://ip-api.com/json/?fields=status,query,city,regionName,country,timezone,isp,org,as');
          const data = await response.json();

          if (data.status !== 'success') {
            throw new Error('Не удалось получить информацию об IP');
          }

          setIpInfo({
            ip: data.query || 'Не определен',
            city: data.city || 'Не определен',
            region: data.regionName || '',
            country: data.country || 'Не определена',
            timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
            isp: data.isp || data.org || data.as || 'Не определен',
            org: data.org || ''
          });
        } catch (fallbackErr) {
          console.error('Fallback error:', fallbackErr);
          setError('Не удалось загрузить информацию об IP');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchIPInfo();
  }, []);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link
          to="/internet"
          className={`inline-flex items-center gap-2 mb-6 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          Назад к интернет-инструментам
        </Link>

        <div className={`rounded-2xl shadow-xl p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="mb-8">
            <div className="text-center flex-1">
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Globe className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Информация об IP
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Узнайте свой IP адрес и местоположение
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="ip-info"
                toolName="Информация об IP"
                category="internet"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Загрузка информации...
              </div>
            </div>
          ) : error ? (
            <div className={`p-6 rounded-xl text-center ${
              theme === 'dark' ? 'bg-red-900/20 border border-red-700' : 'bg-red-50 border border-red-200'
            }`}>
              <p className={`${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                {error}
              </p>
            </div>
          ) : ipInfo ? (
            <div className="space-y-4">
              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <Wifi className={`w-5 h-5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                  <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    IP Адрес
                  </span>
                </div>
                <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {ipInfo.ip}
                </div>
              </div>

              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <MapPin className={`w-5 h-5 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
                  <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Местоположение
                  </span>
                </div>
                <div className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {ipInfo.city}{ipInfo.region && `, ${ipInfo.region}`}, {ipInfo.country}
                </div>
              </div>

              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <Globe className={`w-5 h-5 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
                  <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Часовой пояс
                  </span>
                </div>
                <div className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {ipInfo.timezone}
                </div>
              </div>

              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <Server className={`w-5 h-5 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
                  <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Провайдер
                  </span>
                </div>
                <div className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {ipInfo.isp}
                  {ipInfo.org && ipInfo.org !== ipInfo.isp && (
                    <div className={`text-sm font-normal mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {ipInfo.org}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
