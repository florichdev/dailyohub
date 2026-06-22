import { useState, useRef } from 'react';
import { ArrowLeft, Image as ImageIcon, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

export default function ImageSizeChecker() {
  const { theme } = useThemeStore();
  const [imageInfo, setImageInfo] = useState<{
    name: string;
    size: string;
    width: number;
    height: number;
    type: string;
    url: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setImageInfo({
          name: file.name,
          size: formatFileSize(file.size),
          width: img.width,
          height: img.height,
          type: file.type,
          url: event.target?.result as string,
        });
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Байт';
    const k = 1024;
    const sizes = ['Байт', 'КБ', 'МБ', 'ГБ'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  const getAspectRatio = (width: number, height: number) => {
    const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
    const divisor = gcd(width, height);
    return `${width / divisor}:${height / divisor}`;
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
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <ImageIcon className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Проверка размера изображений
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Узнайте размеры и вес изображения
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="image-size-checker"
                toolName="Проверка размера изображений"
                category="files"
              />
            </div>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
              theme === 'dark'
                ? 'border-gray-600 hover:border-gray-500 bg-gray-700/50'
                : 'border-gray-300 hover:border-gray-400 bg-gray-50'
            }`}
          >
            <Upload className={`w-12 h-12 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`} />
            <p className={`text-lg font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Загрузите изображение
            </p>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Нажмите или перетащите файл
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {imageInfo && (
            <div className="mt-8 space-y-6">
              <div className={`rounded-xl overflow-hidden ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
              }`}>
                <img
                  src={imageInfo.url}
                  alt={imageInfo.name}
                  className="w-full max-h-96 object-contain"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Название файла
                  </div>
                  <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {imageInfo.name}
                  </div>
                </div>

                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Размер файла
                  </div>
                  <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {imageInfo.size}
                  </div>
                </div>

                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Разрешение
                  </div>
                  <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {imageInfo.width} × {imageInfo.height} px
                  </div>
                </div>

                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Соотношение сторон
                  </div>
                  <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {getAspectRatio(imageInfo.width, imageInfo.height)}
                  </div>
                </div>

                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Тип файла
                  </div>
                  <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {imageInfo.type}
                  </div>
                </div>

                <div className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Мегапиксели
                  </div>
                  <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {((imageInfo.width * imageInfo.height) / 1000000).toFixed(2)} MP
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Поддерживаемые форматы
          </h2>
          <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            JPG, PNG, GIF, WebP, SVG, BMP и другие форматы изображений
          </div>
        </div>
      </div>
    </div>
  );
}
