export interface Tool {
  id: string
  title: string
  description: string
  category: string
  icon: string
  path: string
  keywords: string[]
  featured?: boolean
}

export interface Category {
  id: string
  title: string
  description: string
  icon: string
  color: string
  tools: Tool[]
}

export interface CalculatorResult {
  value: number | string
  details?: string
  formula?: string
}

export interface SearchResult {
  tool: Tool
  relevance: number
}