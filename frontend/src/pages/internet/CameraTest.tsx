import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, CameraOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

export default function CameraTest() {
  const { theme } = useThemeStore();
  const [isActive, setIsActive] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 } 
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      setIsActive(true);
      setHasPermission(true);
      setError('');
    } catch (err) {
      console.error('Ошибка доступа к камере:', err);
      setHasPermission(false);
      setError('Не удалось получить доступ к камере');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  };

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
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Camera className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Тест камеры
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Проверьте работу вашей веб-камеры
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="camera-test"
                toolName="Тест камеры"
                category="internet"
              />
            </div>
          </div>

          <div className="text-center mb-6">
            <button
              onClick={isActive ? stopCamera : startCamera}
              className={`px-8 py-4 rounded-xl font-semibold text-lg flex items-center gap-3 mx-auto transition-all ${
                isActive
                  ? theme === 'dark'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-red-500 hover:bg-red-600 text-white'
                  : theme === 'dark'
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-purple-500 hover:bg-purple-600 text-white'
              }`}
            >
              {isActive ? (
                <>
                  <CameraOff className="w-6 h-6" />
                  Остановить камеру
                </>
              ) : (
                <>
                  <Camera className="w-6 h-6" />
                  Включить камеру
                </>
              )}
            </button>
          </div>

          {error && (
            <div className={`p-4 rounded-xl mb-6 ${
              theme === 'dark' ? 'bg-red-900/20 border border-red-700' : 'bg-red-50 border border-red-200'
            }`}>
              <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                ❌ {error}. Разрешите доступ к камере в настройках браузера.
              </p>
            </div>
          )}

          <div className={`rounded-xl overflow-hidden ${
            theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
          }`}>
            {isActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full aspect-video object-cover"
              />
            ) : (
              <div className="w-full aspect-video flex items-center justify-center">
                <div className="text-center">
                  <Camera className={`w-16 h-16 mx-auto mb-4 ${
                    theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                  }`} />
                  <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>
                    Камера выключена
                  </p>
                </div>
              </div>
            )}
          </div>

          {isActive && (
            <div className={`mt-6 p-4 rounded-xl ${
              theme === 'dark' ? 'bg-green-900/20 border border-green-700' : 'bg-green-50 border border-green-200'
            }`}>
              <p className={`text-sm ${theme === 'dark' ? 'text-green-300' : 'text-green-800'}`}>
                ✓ Камера работает нормально
              </p>
            </div>
          )}
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Советы по тестированию
          </h2>
          <ul className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <li>• Разрешите доступ к камере в браузере</li>
            <li>• Проверьте, что камера подключена</li>
            <li>• Убедитесь, что камера не используется другим приложением</li>
            <li>• Проверьте освещение и качество изображения</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
