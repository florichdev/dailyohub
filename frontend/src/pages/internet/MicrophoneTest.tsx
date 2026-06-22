import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Mic, MicOff, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

export default function MicrophoneTest() {
  const { theme } = useThemeStore();
  const [isRecording, setIsRecording] = useState(false);
  const [volume, setVolume] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setHasPermission(true);

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      setIsRecording(true);
      updateVolume();
    } catch (error) {
      console.error('Ошибка доступа к микрофону:', error);
      setHasPermission(false);
    }
  };

  const stopRecording = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setVolume(0);
  };

  const updateVolume = () => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteTimeDomainData(dataArray);

    // Вычисляем RMS (Root Mean Square) для более точного определения громкости
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const normalized = (dataArray[i] - 128) / 128;
      sum += normalized * normalized;
    }
    const rms = Math.sqrt(sum / dataArray.length);
    const volumeLevel = Math.min(100, rms * 300);

    setVolume(volumeLevel);

    animationFrameRef.current = requestAnimationFrame(updateVolume);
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
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-red-900' : 'bg-red-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Mic className={`w-8 h-8 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Тест микрофона
              </h1>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="microphone-test"
                toolName="Тест микрофона"
                category="internet"
              />
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`px-8 py-4 rounded-2xl font-semibold text-lg inline-flex items-center gap-3 transition-all ${
                isRecording
                  ? theme === 'dark'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-red-500 hover:bg-red-600 text-white'
                  : theme === 'dark'
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="w-6 h-6" />
                  Остановить
                </>
              ) : (
                <>
                  <Mic className="w-6 h-6" />
                  Начать тест
                </>
              )}
            </button>
          </div>

          {hasPermission === false && (
            <div className={`p-4 rounded-xl mb-6 ${
              theme === 'dark' ? 'bg-red-900/20 border border-red-700' : 'bg-red-50 border border-red-200'
            }`}>
              <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                ❌ Доступ к микрофону запрещен. Разрешите доступ в настройках браузера.
              </p>
            </div>
          )}

          {isRecording && (
            <div className={`p-8 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-4 mb-4">
                <Volume2 className={`w-6 h-6 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
                <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Уровень громкости
                </span>
              </div>

              <div className={`h-8 rounded-full overflow-hidden ${
                theme === 'dark' ? 'bg-gray-600' : 'bg-gray-200'
              }`}>
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-100"
                  style={{ width: `${volume}%` }}
                />
              </div>

              <div className={`text-center mt-4 text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {Math.round(volume)}%
              </div>

              <p className={`text-center mt-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                Говорите в микрофон, чтобы увидеть уровень громкости
              </p>
            </div>
          )}

          {!isRecording && hasPermission !== false && (
            <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Нажмите кнопку, чтобы начать тест микрофона
            </div>
          )}
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Советы по тестированию
          </h2>
          <ul className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <li>• Разрешите доступ к микрофону в браузере</li>
            <li>• Проверьте, что микрофон подключен и включен</li>
            <li>• Говорите на нормальной громкости</li>
            <li>• Уровень 50-80% считается оптимальным</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
