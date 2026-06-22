import React, { useState } from 'react';
import { ArrowLeft, Type, Copy, RotateCcw, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

interface FormatOption {
  id: string;
  name: string;
  description: string;
  transform: (text: string) => string;
}

const TextFormatter: React.FC = () => {
  const { theme } = useThemeStore();
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('uppercase');
  const [copySuccess, setCopySuccess] = useState(false);

  const formatOptions: FormatOption[] = [
    {
      id: 'uppercase',
      name: 'ВЕРХНИЙ РЕГИСТР',
      description: 'Преобразует весь текст в заглавные буквы',
      transform: (text: string) => text.toUpperCase()
    },
    {
      id: 'lowercase',
      name: 'нижний регистр',
      description: 'Преобразует весь текст в строчные буквы',
      transform: (text: string) => text.toLowerCase()
    },
    {
      id: 'capitalize',
      name: 'Заглавные Буквы',
      description: 'Делает заглавной первую букву каждого слова',
      transform: (text: string) => text.replace(/\b\w/g, l => l.toUpperCase())
    },
    {
      id: 'sentence',
      name: 'Как в предложении',
      description: 'Заглавная буква только в начале предложений',
      transform: (text: string) => {
        return text.toLowerCase().replace(/(^\w|[.!?]\s*\w)/g, l => l.toUpperCase());
      }
    },
    {
      id: 'alternating',
      name: 'чЕрЕдУюЩиЙсЯ',
      description: 'Чередует заглавные и строчные буквы',
      transform: (text: string) => {
        return text.split('').map((char, index) => 
          index % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
        ).join('');
      }
    },
    {
      id: 'inverse',
      name: 'оБРАТНЫЙ рЕГИСТР',
      description: 'Инвертирует регистр каждой буквы',
      transform: (text: string) => {
        return text.split('').map(char => 
          char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase()
        ).join('');
      }
    },
    {
      id: 'remove-spaces',
      name: 'УдалитьПробелы',
      description: 'Удаляет все пробелы из текста',
      transform: (text: string) => text.replace(/\s+/g, '')
    },
    {
      id: 'add-spaces',
      name: 'Д о б а в и т ь   п р о б е л ы',
      description: 'Добавляет пробелы между каждым символом',
      transform: (text: string) => text.split('').join(' ')
    },
    {
      id: 'remove-line-breaks',
      name: 'Удалить переносы строк',
      description: 'Объединяет все строки в одну',
      transform: (text: string) => text.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim()
    },
    {
      id: 'normalize-spaces',
      name: 'Нормализовать пробелы',
      description: 'Заменяет множественные пробелы одним',
      transform: (text: string) => text.replace(/\s+/g, ' ').trim()
    },
    {
      id: 'reverse',
      name: 'тскет йынтаробО',
      description: 'Переворачивает текст задом наперёд',
      transform: (text: string) => text.split('').reverse().join('')
    },
    {
      id: 'reverse-words',
      name: 'авлос йынтаробО',
      description: 'Переворачивает порядок слов',
      transform: (text: string) => text.split(' ').reverse().join(' ')
    }
  ];

  const applyFormat = (formatId: string) => {
    const format = formatOptions.find(f => f.id === formatId);
    if (format && inputText) {
      setOutputText(format.transform(inputText));
    } else {
      setOutputText('');
    }
    setSelectedFormat(formatId);
  };

  const copyToClipboard = async () => {
    if (outputText) {
      try {
        await navigator.clipboard.writeText(outputText);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
  };

  const downloadText = () => {
    if (outputText) {
      const element = document.createElement('a');
      const file = new Blob([outputText], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = 'formatted-text.txt';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  const clearText = () => {
    setInputText('');
    setOutputText('');
  };

  const quickActions = [
    { text: 'Привет, мир!', label: 'Простой текст' },
    { text: 'это пример текста для форматирования. он содержит несколько предложений!', label: 'Текст с предложениями' },
    { text: 'ТЕКСТ   С    МНОЖЕСТВЕННЫМИ     ПРОБЕЛАМИ', label: 'Текст с лишними пробелами' },
    { text: 'Строка 1\nСтрока 2\nСтрока 3', label: 'Многострочный текст' }
  ];

  return (
    <div className={`min-h-screen ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              to="/text"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                  : 'bg-white hover:bg-gray-50 text-gray-700'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Назад к текстовым инструментам
            </Link>
          </div>

          <div className="mb-8">
            <div className="text-center flex-1">
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Type className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Форматирование текста
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Преобразование текста в различные форматы и стили
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="text-formatter"
                toolName="Форматирование текста"
                category="text"
              />
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Input and Output */}
            <div className="lg:col-span-2 space-y-6">
              {/* Input */}
              <div className={`p-6 rounded-xl shadow-lg ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    Исходный текст
                  </h3>
                  <button
                    onClick={clearText}
                    className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Очистить
                  </button>
                </div>
                <textarea
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    if (e.target.value) {
                      applyFormat(selectedFormat);
                    } else {
                      setOutputText('');
                    }
                  }}
                  placeholder="Введите текст для форматирования..."
                  className={`w-full h-40 px-4 py-3 border rounded-lg resize-none ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
                />
                <div className={`mt-2 text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Символов: {inputText.length}
                </div>
              </div>

              {/* Quick actions */}
              <div className={`p-4 rounded-xl ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              }`}>
                <h4 className={`text-sm font-medium mb-3 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Примеры текста:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {quickActions.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setInputText(action.text);
                        applyFormat(selectedFormat);
                      }}
                      className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Output */}
              <div className={`p-6 rounded-xl shadow-lg ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    Результат
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={copyToClipboard}
                      disabled={!outputText}
                      className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm transition-colors ${
                        outputText
                          ? theme === 'dark'
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'bg-green-500 hover:bg-green-600 text-white'
                          : theme === 'dark'
                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <Copy className="w-4 h-4" />
                      {copySuccess ? 'Скопировано!' : 'Копировать'}
                    </button>
                    <button
                      onClick={downloadText}
                      disabled={!outputText}
                      className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm transition-colors ${
                        outputText
                          ? theme === 'dark'
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                          : theme === 'dark'
                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <Download className="w-4 h-4" />
                      Скачать
                    </button>
                  </div>
                </div>
                <div className={`w-full h-40 px-4 py-3 border rounded-lg overflow-auto ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-gray-50 border-gray-300 text-gray-900'
                }`}>
                  {outputText || (
                    <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                      Результат форматирования появится здесь...
                    </span>
                  )}
                </div>
                <div className={`mt-2 text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Символов: {outputText.length}
                </div>
              </div>
            </div>

            {/* Format Options */}
            <div className={`p-6 rounded-xl shadow-lg ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Варианты форматирования
              </h3>
              <div className="space-y-2">
                {formatOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => applyFormat(option.id)}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${
                      selectedFormat === option.id
                        ? theme === 'dark'
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-500 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <div className="font-medium mb-1">{option.name}</div>
                    <div className={`text-xs ${
                      selectedFormat === option.id
                        ? 'text-purple-100'
                        : theme === 'dark'
                          ? 'text-gray-400'
                          : 'text-gray-500'
                    }`}>
                      {option.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>


        </div>
      </div>
    </div>
  );
};

export default TextFormatter;