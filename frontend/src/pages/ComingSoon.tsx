import { Link } from 'react-router-dom'
import { Construction, ArrowLeft } from 'lucide-react'

interface ComingSoonProps {
  toolName: string
}

export default function ComingSoon({ toolName }: ComingSoonProps) {
  return (
    <div className="text-center py-16">
      <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-8">
        <Construction className="w-12 h-12 text-yellow-600" />
      </div>
      
      <h1 className="text-4xl font-bold text-gray-900 mb-4">{toolName}</h1>
      <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
        Этот инструмент находится в разработке. Мы работаем над его созданием и скоро он будет доступен!
      </p>
      
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Вернуться на главную</span>
        </Link>
        
        <div className="text-sm text-gray-500">
          <p>Пока что вы можете воспользоваться другими доступными инструментами:</p>
        </div>
      </div>
      
      <div className="mt-12 p-6 bg-blue-50 rounded-lg max-w-4xl mx-auto">
        <h3 className="font-semibold text-gray-900 mb-4">Уже доступно (10 инструментов):</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          <Link 
            to="/calculators/percentage" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>📊</span>
            <span>Калькулятор процентов</span>
          </Link>
          <Link 
            to="/calculators/fractions" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>🔢</span>
            <span>Калькулятор дробей</span>
          </Link>
          <Link 
            to="/calculators/average" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>📈</span>
            <span>Среднее значение</span>
          </Link>
          <Link 
            to="/health/bmi" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>⚖️</span>
            <span>Калькулятор ИМТ</span>
          </Link>
          <Link 
            to="/health/age" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>📅</span>
            <span>Калькулятор возраста</span>
          </Link>
          <Link 
            to="/converters/temperature" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>🌡️</span>
            <span>Конвертер температуры</span>
          </Link>
          <Link 
            to="/converters/units" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>📏</span>
            <span>Конвертер единиц</span>
          </Link>
          <Link 
            to="/text/password-generator" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>🔐</span>
            <span>Генератор паролей</span>
          </Link>
          <Link 
            to="/text/character-counter" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>🔤</span>
            <span>Подсчёт символов</span>
          </Link>
          <Link 
            to="/time/timer" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2"
          >
            <span>⏰</span>
            <span>Онлайн таймер</span>
          </Link>
          <Link 
            to="/" 
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-2 col-span-full justify-center mt-2 pt-2 border-t border-primary-200"
          >
            <span>🏠</span>
            <span>Посмотреть все инструменты</span>
          </Link>
        </div>
      </div>
    </div>
  )
}