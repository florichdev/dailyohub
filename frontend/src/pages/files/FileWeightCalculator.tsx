import { useState } from 'react';
import { ArrowLeft, Scale, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

interface FileItem {
  id: number;
  name: string;
  size: number;
  unit: string;
}

const units = ['Байт', 'КБ', 'МБ', 'ГБ', 'ТБ', 'ПБ'];
const toBytes: Record<string, number> = {
  'Байт': 1,
  'КБ': 1024,
  'МБ': 1024 ** 2,
  'ГБ': 1024 ** 3,
  'ТБ': 1024 ** 4,
  'ПБ': 1024 ** 5,
};

export default function FileWeightCalculator() {
  const { theme } = useThemeStore();
  const [files, setFiles] = useState<FileItem[]>([
    { id: 1, name: 'Файл 1', size: 100, unit: 'МБ' }
  ]);
  const [nextId, setNextId] = useState(2);

  const addFile = () => {
    setFiles([...files, { id: nextId, name: `Файл ${nextId}`, size: 0, unit: 'МБ' }]);
    setNextId(nextId + 1);
  };

  const removeFile = (id: number) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const updateFile = (id: number, field: keyof FileItem, value: any) => {
    setFiles(files.map(f => f.id === id ? { ...f, [field]: value } : f));
  };

  const totalBytes = files.reduce((sum, file) => {
    return sum + (file.size * toBytes[file.unit]);
  }, 0);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Байт';
    const k = 1024;
    const sizes = ['Байт', 'КБ', 'МБ', 'ГБ', 'ТБ', 'ПБ'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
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
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-green-900' : 'bg-green-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Scale className={`w-8 h-8 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Калькулятор веса файлов
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Подсчёт общего размера нескольких файлов
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="file-weight-calculator"
                toolName="Калькулятор веса файлов"
                category="files"
              />
            </div>
          </div>

          <div className="space-y-4 mb-6">
            {files.map((file) => (
              <div key={file.id} className={`p-4 rounded-xl ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <div className="grid grid-cols-12 gap-3 items-center">
                  <input
                    type="text"
                    value={file.name}
                    onChange={(e) => updateFile(file.id, 'name', e.target.value)}
                    className={`col-span-5 px-3 py-2 rounded-lg ${
                      theme === 'dark'
                        ? 'bg-gray-600 text-white'
                        : 'bg-white text-gray-900'
                    }`}
                    placeholder="Название"
                  />
                  <input
                    type="number"
                    value={file.size}
                    onChange={(e) => updateFile(file.id, 'size', parseFloat(e.target.value) || 0)}
                    className={`col-span-3 px-3 py-2 rounded-lg ${
                      theme === 'dark'
                        ? 'bg-gray-600 text-white'
                        : 'bg-white text-gray-900'
                    }`}
                    placeholder="Размер"
                  />
                  <select
                    value={file.unit}
                    onChange={(e) => updateFile(file.id, 'unit', e.target.value)}
                    className={`col-span-3 px-3 py-2 rounded-lg ${
                      theme === 'dark'
                        ? 'bg-gray-600 text-white'
                        : 'bg-white text-gray-900'
                    }`}
                  >
                    {units.map(unit => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => removeFile(file.id)}
                    className={`col-span-1 p-2 rounded-lg ${
                      theme === 'dark'
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-red-500 hover:bg-red-600'
                    } text-white`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={addFile}
            className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 ${
              theme === 'dark'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            <Plus className="w-5 h-5" />
            Добавить файл
          </button>

          <div className={`mt-8 p-6 rounded-xl ${
            theme === 'dark' ? 'bg-green-900/20 border-2 border-green-700' : 'bg-green-50 border-2 border-green-200'
          }`}>
            <div className={`text-sm mb-2 ${theme === 'dark' ? 'text-green-300' : 'text-green-700'}`}>
              Общий размер:
            </div>
            <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {formatSize(totalBytes)}
            </div>
            <div className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Файлов: {files.length}
            </div>
          </div>
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Примеры использования
          </h2>
          <ul className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <li>• Подсчет общего размера проекта</li>
            <li>• Планирование места на диске</li>
            <li>• Оценка времени загрузки файлов</li>
            <li>• Проверка лимитов хранилища</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
