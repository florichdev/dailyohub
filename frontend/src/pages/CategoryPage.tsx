import { Link } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { useCatalogStore } from '@/stores/useCatalogStore'
import { useThemeStore } from '@/stores/useThemeStore'
import AdBanner from '@/components/UI/AdBanner'
import ToolIcon from '@/components/ToolIcon'

interface CategoryPageProps {
  categoryId: string
}

export default function CategoryPage({ categoryId }: CategoryPageProps) {
  const { theme } = useThemeStore()
  const category = useCatalogStore((s) => s.getCategoryById(categoryId))

  if (!category) {
    return (
      <div className="text-center py-12">
        <h1 className={`text-4xl font-bold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Категория не найдена
        </h1>
        <Link
          to="/"
          className={theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-700'}
        >
          Вернуться на главную
        </Link>
      </div>
    )
  }

  const IconComponent = Icons[category.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>

  return (
    <div className="space-y-8">
      <div className="text-center py-8">
        <div className={`w-20 h-20 ${category.color} rounded-lg flex items-center justify-center mx-auto mb-6`}>
          {IconComponent && <IconComponent className="w-10 h-10 text-white" />}
        </div>
        <h1 className={`text-4xl font-bold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          {category.title}
        </h1>
        <p className={`text-xl max-w-2xl mx-auto ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {category.description}
        </p>
      </div>

      <AdBanner size="large" position="top" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
        {category.tools.map((tool) => (
          <Link
            key={tool.id}
            to={tool.path}
            className="card hover:shadow-md transition-shadow group flex flex-col items-center text-center"
          >
            <div className={`w-16 h-16 rounded-lg flex items-center justify-center transition-colors ${
              theme === 'dark'
                ? 'bg-primary-900/30 group-hover:bg-primary-800/40'
                : 'bg-primary-100 group-hover:bg-primary-200'
            }`}>
              <ToolIcon
                toolId={tool.id}
                iconName={tool.icon}
                className={`w-8 h-8 ${theme === 'dark' ? 'text-primary-400' : 'text-primary-600'}`}
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center">
              <h3 className={`font-semibold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {tool.title}
              </h3>
              <p className={`text-sm mb-3 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {tool.description}
              </p>
              {tool.featured && (
                <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                  theme === 'dark'
                    ? 'bg-primary-900/30 text-primary-400'
                    : 'bg-primary-100 text-primary-700'
                }`}>
                  Популярный
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      <AdBanner size="medium" position="inline" />
    </div>
  )
}
