import { Link } from 'react-router-dom'
import { Menu, Search, Sun, Moon, X, ChevronDown, LogIn, Star, Crown } from 'lucide-react'
import { useState } from 'react'
import { useThemeStore } from '@/stores/useThemeStore'
import { useSearchStore } from '@/stores/useSearchStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCatalogStore } from '@/stores/useCatalogStore'
import SearchResults from './SearchResults'
import UserMenu from '@/components/UserMenu'

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const { theme, toggleTheme } = useThemeStore()
  const { query, search, clearSearch, isOpen } = useSearchStore()
  const { isAuthenticated, user } = useAuthStore()
  const categories = useCatalogStore((s) => s.categories)

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.trim()) {
      search(value)
    } else {
      clearSearch()
    }
  }

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-200 ${
      theme === 'dark' 
        ? 'bg-gray-800/80 border-gray-700' 
        : 'bg-white/80 border-gray-200'
    }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          {/* Left section - Logo */}
          <div className="flex-1 flex items-center">
            <Link to="/" className={`flex items-center space-x-2 text-xl font-bold transition-colors ${
              theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
            }`}>
              <div className="w-8 h-8 bg-primary-500 rounded-xl flex items-center justify-center">
                <span className="text-white text-sm font-bold">D</span>
              </div>
              <span className="hidden md:inline">DailyoHub</span>
            </Link>
          </div>

          {/* Center section - Search (hidden on mobile) */}
          <div className="hidden md:flex flex-1 justify-center">
            <div className="relative w-full max-w-md">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                }`} />
                <input
                  type="text"
                  placeholder="Поиск инструментов..."
                  value={query}
                  onChange={handleSearchChange}
                  className={`pl-10 pr-4 py-2 w-full border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${
                    theme === 'dark' 
                      ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
              {isOpen && <SearchResults />}
            </div>
          </div>

          {/* Right section - Navigation */}
          <div className="flex-1 flex items-center justify-end space-x-2 md:space-x-4">
            <div className="hidden md:block relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`p-2 rounded-xl transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
                title="Разделы"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              {isDropdownOpen && (
                <div className={`absolute top-full right-0 mt-1 w-64 rounded-2xl shadow-lg border py-2 z-50 ${
                  theme === 'dark'
                    ? 'bg-gray-800 border-gray-700'
                    : 'bg-white border-gray-200'
                }`}>
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/${category.id}`}
                      className={`flex items-center space-x-3 px-4 py-2 transition-colors ${
                        theme === 'dark'
                          ? 'text-gray-300 hover:bg-gray-700 hover:text-gray-100'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <div className={`w-8 h-8 ${category.color} rounded-xl flex items-center justify-center`}>
                        <span className="text-white text-xs">
                          {category.title.charAt(0)}
                        </span>
                      </div>
                      <span className="font-medium">{category.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {isAuthenticated && (
              <>
                <Link
                  to="/favorites"
                  className={`p-2 rounded-xl transition-colors relative ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                  title="Избранные инструменты"
                >
                  <Star className="w-5 h-5" />
                </Link>

                <Link
                  to="/subscription"
                  className={`p-2 rounded-xl transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                  title="Подписки"
                >
                  <Crown className="w-5 h-5" />
                </Link>
              </>
            )}

            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <Link
                to="/login"
                className={`hidden md:flex items-center space-x-2 px-4 py-2 rounded-xl transition-colors ${
                  theme === 'dark'
                    ? 'bg-primary-600 hover:bg-primary-700 text-white'
                    : 'bg-primary-500 hover:bg-primary-600 text-white'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span className="text-sm font-medium">Войти</span>
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-2 rounded-xl transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className={`md:hidden py-4 border-t ${
            theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="space-y-4">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                }`} />
                <input
                  type="text"
                  placeholder="Поиск инструментов..."
                  value={query}
                  onChange={handleSearchChange}
                  className={`pl-10 pr-4 py-2 w-full border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${
                    theme === 'dark' 
                      ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
                {isOpen && <SearchResults />}
              </div>
              
              <div className="space-y-2">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/${category.id}`}
                    className={`flex items-center space-x-3 py-2 font-medium transition-colors ${
                      theme === 'dark'
                        ? 'text-gray-300 hover:text-gray-100'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div className={`w-6 h-6 ${category.color} rounded-xl flex items-center justify-center`}>
                      <span className="text-white text-xs">
                        {category.title.charAt(0)}
                      </span>
                    </div>
                    <span>{category.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>
      
      {/* Overlay для закрытия dropdown */}
      {isDropdownOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsDropdownOpen(false)}
        />
      )}
    </header>
  )
}