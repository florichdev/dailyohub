import { useState } from 'react';
import { ArrowLeft, Delete } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

export default function Calculator() {
  const { theme } = useThemeStore();
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [newNumber, setNewNumber] = useState(true);

  const handleNumber = (num: string) => {
    if (newNumber) {
      setDisplay(num);
      setNewNumber(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const handleDecimal = () => {
    if (newNumber) {
      setDisplay('0.');
      setNewNumber(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleOperation = (op: string) => {
    if (previousValue !== null && !newNumber) {
      calculate();
    }
    setPreviousValue(display);
    setOperation(op);
    setNewNumber(true);
  };

  const calculate = () => {
    if (previousValue === null || operation === null) return;

    const prev = parseFloat(previousValue);
    const current = parseFloat(display);
    let result = 0;

    switch (operation) {
      case '+':
        result = prev + current;
        break;
      case '-':
        result = prev - current;
        break;
      case '×':
        result = prev * current;
        break;
      case '÷':
        result = current !== 0 ? prev / current : 0;
        break;
      case '%':
        result = prev % current;
        break;
    }

    setDisplay(result.toString());
    setPreviousValue(null);
    setOperation(null);
    setNewNumber(true);
  };

  const clear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setNewNumber(true);
  };

  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
      setNewNumber(true);
    }
  };

  const toggleSign = () => {
    setDisplay((parseFloat(display) * -1).toString());
  };

  const buttons = [
    ['C', '⌫', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['±', '0', '.', '='],
  ];

  const getButtonClass = (btn: string) => {
    const baseClass = 'p-6 text-xl font-semibold rounded-xl transition-all duration-200 active:scale-95';
    
    if (btn === '=') {
      return `${baseClass} ${
        theme === 'dark'
          ? 'bg-blue-600 hover:bg-blue-700 text-white'
          : 'bg-blue-500 hover:bg-blue-600 text-white'
      }`;
    }
    
    if (['÷', '×', '-', '+', '%'].includes(btn)) {
      return `${baseClass} ${
        theme === 'dark'
          ? 'bg-gray-700 hover:bg-gray-600 text-blue-400'
          : 'bg-gray-200 hover:bg-gray-300 text-blue-600'
      }`;
    }
    
    if (['C', '⌫', '±'].includes(btn)) {
      return `${baseClass} ${
        theme === 'dark'
          ? 'bg-gray-700 hover:bg-gray-600 text-red-400'
          : 'bg-gray-200 hover:bg-gray-300 text-red-600'
      }`;
    }
    
    return `${baseClass} ${
      theme === 'dark'
        ? 'bg-gray-800 hover:bg-gray-700 text-white'
        : 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-200'
    }`;
  };

  const handleButtonClick = (btn: string) => {
    if (btn >= '0' && btn <= '9') {
      handleNumber(btn);
    } else if (btn === '.') {
      handleDecimal();
    } else if (['+', '-', '×', '÷', '%'].includes(btn)) {
      handleOperation(btn);
    } else if (btn === '=') {
      calculate();
    } else if (btn === 'C') {
      clear();
    } else if (btn === '⌫') {
      backspace();
    } else if (btn === '±') {
      toggleSign();
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-md">
        <Link
          to="/calculators"
          className={`inline-flex items-center gap-2 mb-6 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          Назад к калькуляторам
        </Link>

        <div className={`rounded-2xl shadow-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h1 className={`text-3xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Калькулятор
          </h1>

          {/* Display */}
          <div
            className={`mb-6 p-6 rounded-xl ${
              theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'
            }`}
          >
            {operation && previousValue && (
              <div className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {previousValue} {operation}
              </div>
            )}
            <div
              className={`text-4xl font-bold text-right break-all ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}
            >
              {display}
            </div>
          </div>

          {/* Buttons */}
          <div className="grid grid-cols-4 gap-3">
            {buttons.flat().map((btn, index) => (
              <button
                key={index}
                onClick={() => handleButtonClick(btn)}
                className={getButtonClass(btn)}
              >
                {btn === '⌫' ? <Delete className="w-6 h-6 mx-auto" /> : btn}
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className={`mt-6 p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Возможности
          </h2>
          <ul className={`space-y-1 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <li>• Базовые операции: +, -, ×, ÷</li>
            <li>• Остаток от деления (%)</li>
            <li>• Смена знака (±)</li>
            <li>• Десятичные числа</li>
            <li>• Удаление последнего символа (⌫)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
