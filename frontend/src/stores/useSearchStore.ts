import { create } from 'zustand'
import { SearchResult, Tool } from '@/types'
import { getAllTools } from '@/config/tools'

interface SearchState {
  query: string
  results: SearchResult[]
  isOpen: boolean
  setQuery: (query: string) => void
  setIsOpen: (isOpen: boolean) => void
  search: (query: string) => void
  clearSearch: () => void
}

const searchTools = (query: string, tools: Tool[]): SearchResult[] => {
  if (!query.trim()) return []
  
  const searchTerm = query.toLowerCase().trim()
  const results: SearchResult[] = []
  
  tools.forEach(tool => {
    let relevance = 0
    
    if (tool.title.toLowerCase().includes(searchTerm)) {
      relevance += 10
    }
    
    if (tool.description.toLowerCase().includes(searchTerm)) {
      relevance += 5
    }
    
    tool.keywords.forEach(keyword => {
      if (keyword.toLowerCase().includes(searchTerm)) {
        relevance += 3
      }
    })
    
    if (relevance > 0) {
      results.push({ tool, relevance })
    }
  })
  
  return results.sort((a, b) => b.relevance - a.relevance).slice(0, 8)
}

export const useSearchStore = create<SearchState>((set) => ({
  query: '',
  results: [],
  isOpen: false,
  
  setQuery: (query) => set({ query }),
  
  setIsOpen: (isOpen) => set({ isOpen }),
  
  search: (query) => {
    const tools = getAllTools()
    const results = searchTools(query, tools)
    set({ query, results, isOpen: query.length > 0 })
  },
  
  clearSearch: () => set({ query: '', results: [], isOpen: false })
}))