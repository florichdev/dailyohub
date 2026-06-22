import { useState } from 'react'
import { ArrowLeft, Key, Copy, RefreshCw, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavoriteButton from '@/components/FavoriteButton';
import { useThemeStore } from '@/stores/useThemeStore';

export default function PasswordGenerator() {
  const { theme } = useThemeStore();
  const [password, setPassword] = useState('')
  const [length, setLength] = useState(12)
  const [includeUppercase, setIncludeUppercase] = useState(true)
  const [includeLowercase, setIncludeLowercase] = useState(true)
  const [includeNumbers, setIncludeNumbers] = useState(true)
  const [includeSymbols, setIncludeSymbols] = useState(true)
  const [excludeSimilar, setExcludeSimilar] = useState(false)
  const [copied, setCopied] = useState(false)

  const generatePassword = () => {
    let charset = ''
    
    if (includeUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    if (includeLowercase) charset += 'abcdefghijklmnopqrstuvwxyz'
    if (includeNumbers) charset += '0123456789'
    if (includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?'
    
    if (excludeSimilar) {
      charset = charset.replace(/[il1Lo0O]/g, '')
    }
    
    if (charset === '') {
      alert('Выберите хотя бы один тип символов!')
      return
    }
    
    let result = ''
    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length))
    }
    
    setPassword(result)
    setCopied(false)
  }

  const copyToClipboard = async () => {
    if (password) {
      try {
        await navigator.clipboard.writeText(password)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        console.error('Ошибка копирования:', err)
      }
    }
  }

  const getPasswordStrength = (pwd: string) => {
    let score = 0
    if (pwd.length >= 8) score++
    if (pwd.length >= 12) score++
    if (/[a-z]/.test(pwd)) score++
    if (/[A-Z]/.test(pwd)) score++
    if (/[0-9]/.test(pwd)) score++
    if (/[^A-Za-z0-9]/.test(pwd)) score++
    
    if (score < 3) return { text: 'Слабый', color: 'text-red-600', bg: 'bg-red-100' }
    if (score < 5) return { text: 'Средний', color: 'text-yellow-600', bg: 'bg-yellow-100' }
    return { text: 'Сильный', color: 'text-green-600', bg: 'bg-green-100' }
  }

  const strength = password ? getPasswordStrength(password) : null

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/text" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к текстам</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <Key className="w-8 h-8 text-orange-600 dark:text-orange-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2 text-center text-gray-900 dark:text-gray-100">Генератор паролей</h1>
          <p className="text-base text-center text-gray-600 dark:text-gray-300">
            Создание надёжных паролей для защиты ваших аккаунтов
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="password-generator"
            toolName="Генератор паролей"
            category="text"
          />
        </div>
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div className="space-y-6">
          {/* Настройки длины */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Длина пароля: {length} символов
            </label>
            <input
              type="range"
              min="4"
              max="50"
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>4</span>
              <span>50</span>
            </div>
          </div>

          {/* Настройки символов */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-700">Включить символы:</h3>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={includeUppercase}
                onChange={(e) => setIncludeUppercase(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Заглавные буквы (A-Z)</span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={includeLowercase}
                onChange={(e) => setIncludeLowercase(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Строчные буквы (a-z)</span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={includeNumbers}
                onChange={(e) => setIncludeNumbers(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Цифры (0-9)</span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={includeSymbols}
                onChange={(e) => setIncludeSymbols(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Символы (!@#$%^&*)</span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={excludeSimilar}
                onChange={(e) => setExcludeSimilar(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Исключить похожие символы (i, l, 1, L, o, 0, O)</span>
            </label>
          </div>

          <button
            onClick={generatePassword}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center space-x-2"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Сгенерировать пароль</span>
          </button>

          {password && (
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={password}
                  readOnly
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg bg-gray-50 font-mono text-lg"
                />
                <button
                  onClick={copyToClipboard}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>

              {strength && (
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${strength.bg} ${strength.color}`}>
                  Надёжность: {strength.text}
                </div>
              )}

              {copied && (
                <div className="text-green-600 text-sm font-medium">
                  ✓ Пароль скопирован в буфер обмена
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className={`max-w-4xl mx-auto rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Советы по безопасности паролей</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">✅ Рекомендации</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Используйте уникальные пароли для каждого сайта</li>
              <li>• Длина пароля не менее 12 символов</li>
              <li>• Включайте разные типы символов</li>
              <li>• Используйте менеджер паролей</li>
              <li>• Включите двухфакторную аутентификацию</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">❌ Избегайте</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Личная информация (имена, даты рождения)</li>
              <li>• Словарные слова</li>
              <li>• Простые последовательности (123456, qwerty)</li>
              <li>• Повторное использование паролей</li>
              <li>• Сохранение паролей в браузере на чужих устройствах</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}