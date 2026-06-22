import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import { useCatalogStore } from '@/stores/useCatalogStore'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const { theme } = useThemeStore()
  const categories = useCatalogStore((s) => s.categories)

  const firstColumnCategories = categories.slice(0, 6)
  const secondColumnCategories = categories.slice(6)

  return (
    <footer className={`border-t mt-16 transition-colors duration-200 ${
      theme === 'dark' 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-gray-50 border-gray-200'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link to="/" className={`flex items-center space-x-2 text-xl font-bold mb-4 transition-colors ${
              theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
            }`}>
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">D</span>
              </div>
              <span>DailyoHub</span>
            </Link>
            <p className={`mb-4 transition-colors ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Полезные онлайн-инструменты для повседневной цифровой жизни. 
              Быстро, удобно, без регистрации.
            </p>
          </div>

          <div>
            <h3 className={`font-semibold mb-4 transition-colors ${
              theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
            }`}>Категории</h3>
            <ul className="space-y-2">
              {firstColumnCategories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/${category.id}`}
                    className={`transition-colors text-sm ${
                      theme === 'dark' 
                        ? 'text-gray-400 hover:text-gray-200' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={`font-semibold mb-4 transition-colors ${
              theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
            }`}>Инструменты</h3>
            <ul className="space-y-2">
              {secondColumnCategories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/${category.id}`}
                    className={`transition-colors text-sm ${
                      theme === 'dark' 
                        ? 'text-gray-400 hover:text-gray-200' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`border-t mt-8 pt-8 transition-colors ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex flex-col items-center space-y-4 sm:flex-row sm:justify-between sm:space-y-0">
            <p className={`text-sm text-center transition-colors ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              © {currentYear} DailyoHub. Все права защищены.
            </p>
            <div className="flex flex-col items-center space-y-2 sm:flex-row sm:space-y-0 sm:space-x-6">
              <Link to="/privacy" className={`text-sm transition-colors ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-gray-200' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}>
                Конфиденциальность
              </Link>
              <Link to="/terms" className={`text-sm transition-colors ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-gray-200' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}>
                Условия использования
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}