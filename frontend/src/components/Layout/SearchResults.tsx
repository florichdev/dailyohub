import { Link } from 'react-router-dom'
import { useSearchStore } from '@/stores/useSearchStore'
import * as Icons from 'lucide-react'

export default function SearchResults() {
  const { results, clearSearch } = useSearchStore()

  if (results.length === 0) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
        <p className="text-gray-500 text-sm">Ничего не найдено</p>
      </div>
    )
  }

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
      {results.map(({ tool }) => {
        const IconComponent = Icons[tool.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>
        
        return (
          <Link
            key={tool.id}
            to={tool.path}
            onClick={clearSearch}
            className="flex items-center space-x-3 p-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
          >
            <div className="flex-shrink-0">
              {IconComponent && <IconComponent className="w-5 h-5 text-primary-500" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {tool.title}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {tool.description}
              </p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}