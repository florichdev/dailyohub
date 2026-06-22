import { useState } from 'react';
import { ArrowLeft, Activity, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';
import { API_URL } from '@/lib/apiUrl';
import axios from 'axios';

interface PingResult {
  success: boolean;
  ping: number | null;
  timestamp: string;
  error?: string;
}

export default function PingTest() {
  const { theme } = useThemeStore();
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<number[]>([]);
  const [host, setHost] = useState('google.com');
  const [error, setError] = useState<string | null>(null);

  const runPingTest = async () => {
    setTesting(true);
    setResults([]);
    setError(null);

    try {
      for (let i = 0; i < 10; i++) {
        const response = await axios.post<PingResult>(
          `${API_URL}/api/ping`,
          { host }
        );

        if (response.data.success && response.data.ping !== null) {
          setResults(prev => [...prev, response.data.ping!]);
        } else {
          setError(response.data.error || 'Хост недоступен');
          break;
        }

        // Небольшая задержка между запросами
        if (i < 9) {
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }
    } catch (err) {
      setError('Ошибка при выполнении теста. Проверьте подключение к серверу.');
      console.error('Ping test error:', err);
    } finally {
      setTesting(false);
    }
  };

  const avgPing = results.length > 0 
    ? Math.round(results.reduce((a, b) => a + b, 0) / results.length)
    : 0;
  const minPing = results.length > 0 ? Math.min(...results) : 0;
  const maxPing = results.length > 0 ? Math.max(...results) : 0;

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
          <div className="mb-6">
            <div className="text-center flex-1">
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-green-900' : 'bg-green-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Activity className={`w-8 h-8 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Пинг тест
              </h1>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="ping-test"
                toolName="Пинг тест"
                category="internet"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className={`block mb-2 text-sm font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Хост для проверки
            </label>
            <input
              type="text"
              value={host}
              onChange={(e) => setHost(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl ${
                theme === 'dark'
                  ? 'bg-gray-700 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
              placeholder="google.com"
            />
          </div>

          <button
            onClick={runPingTest}
            disabled={testing || !host}
            className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 ${
              testing || !host
                ? 'bg-gray-400 cursor-not-allowed'
                : theme === 'dark'
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            <Play className="w-5 h-5" />
            {testing ? 'Тестирование...' : 'Начать тест'}
          </button>

          {error && (
            <div className={`mt-4 p-4 rounded-xl ${
              theme === 'dark' ? 'bg-red-900/20 border border-red-700' : 'bg-red-50 border border-red-200'
            }`}>
              <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                ❌ {error}
              </p>
            </div>
          )}

          {results.length > 0 && (
            <div className="mt-8">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className={`p-4 rounded-xl text-center ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {avgPing} мс
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Средний
                  </div>
                </div>
                <div className={`p-4 rounded-xl text-center ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {minPing} мс
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Минимум
                  </div>
                </div>
                <div className={`p-4 rounded-xl text-center ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {maxPing} мс
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Максимум
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <h3 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Результаты пингов:
                </h3>
                <div className="space-y-1 text-sm font-mono">
                  {results.map((ping, i) => (
                    <div key={i} className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      Пинг #{i + 1}: {ping} мс
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={`mt-6 p-4 rounded-xl ${
          theme === 'dark' ? 'bg-blue-900/20 border border-blue-700' : 'bg-blue-50 border border-blue-200'
        }`}>
          <p className={`text-sm text-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
            Тест выполняет реальный ping с сервера. Результаты могут зависеть от расположения сервера и качества соединения.
          </p>
        </div>
      </div>
    </div>
  );
}
