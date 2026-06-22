import { Link } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { useCatalogStore } from '@/stores/useCatalogStore'
import ToolIcon from '@/components/ToolIcon'
import { useThemeStore } from '@/stores/useThemeStore'
import AdBanner from '@/components/UI/AdBanner'

export default function Home() {
  const { theme } = useThemeStore()
  const categories = useCatalogStore((s) => s.categories)
  const featuredTools = useCatalogStore((s) => s.getFeaturedTools())

  return (
    <div className="space-y-12">
      <section className="text-center py-12">
        <h1 className={`text-4xl md:text-6xl font-bold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          DailyoHub
        </h1>
        <p className={`text-2xl md:text-3xl font-medium mb-6 ${
          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
        }`}>
          Полезные онлайн-инструменты для повседневной жизни
        </p>
        <p className={`text-lg mb-8 max-w-3xl mx-auto ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        }`}>
          Калькуляторы, конвертеры и полезные инструменты — без регистрации, бесплатно
        </p>
        <AdBanner size="large" position="top" />
      </section>

      <section>
        <h2 className={`text-2xl font-bold mb-8 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Популярные инструменты
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredTools.slice(0, 8).map((tool) => (
            <Link
              key={tool.id}
              to={tool.path}
              className="card hover:shadow-md transition-shadow group flex items-center gap-4 p-4"
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                theme === 'dark' ? 'bg-primary-900/30' : 'bg-primary-100'
              }`}>
                <ToolIcon
                  toolId={tool.id}
                  iconName={tool.icon}
                  className={`w-6 h-6 ${theme === 'dark' ? 'text-primary-400' : 'text-primary-600'}`}
                />
              </div>
              <div className="min-w-0 text-left">
                <h3 className={`font-semibold text-sm truncate ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {tool.title}
                </h3>
                <p className={`text-xs truncate ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {tool.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AdBanner size="medium" position="inline" />

      <section>
        <h2 className={`text-2xl font-bold mb-8 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Все категории
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => {
            const IconComponent = Icons[category.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>
            
            return (
              <Link
                key={category.id}
                to={`/${category.id}`}
                className="card hover:shadow-md transition-shadow group text-center"
              >
                <div className={`w-16 h-16 ${category.color} rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform`}>
                  {IconComponent && <IconComponent className="w-8 h-8 text-white" />}
                </div>
                <h3 className={`font-semibold mb-2 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {category.title}
                </h3>
                <p className={`text-sm mb-4 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {category.description}
                </p>
                <p className={`text-xs ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                }`}>
                  {category.tools.length} инструментов
                </p>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}