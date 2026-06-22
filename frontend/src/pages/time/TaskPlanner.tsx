import React, { useState, useEffect } from 'react'
import { ArrowLeft, Plus, Calendar, Filter, Download, Upload, Trash2, Edit3, Check, X, Clock, Flag, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface Task {
  id: string
  title: string
  description: string
  category: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'todo' | 'in-progress' | 'completed'
  dueDate: string
  createdAt: string
  completedAt?: string
  estimatedTime: number // в минутах
  actualTime?: number
  tags: string[]
}

interface Category {
  id: string
  name: string
  color: string
  icon: string
}

const defaultCategories: Category[] = [
  { id: 'work', name: 'Работа', color: 'blue', icon: '💼' },
  { id: 'personal', name: 'Личное', color: 'green', icon: '🏠' },
  { id: 'health', name: 'Здоровье', color: 'red', icon: '❤️' },
  { id: 'learning', name: 'Обучение', color: 'purple', icon: '📚' },
  { id: 'finance', name: 'Финансы', color: 'yellow', icon: '💰' },
  { id: 'shopping', name: 'Покупки', color: 'pink', icon: '🛒' }
]

const priorityColors = {
  low: 'text-gray-500 bg-gray-100',
  medium: 'text-blue-600 bg-blue-100',
  high: 'text-orange-600 bg-orange-100',
  urgent: 'text-red-600 bg-red-100'
}

const priorityLabels = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  urgent: 'Срочный'
}

export default function TaskPlanner() {
  const { theme } = useThemeStore()
  const [tasks, setTasks] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>(defaultCategories)
  const [showAddTask, setShowAddTask] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [filter, setFilter] = useState({
    status: 'all',
    category: 'all',
    priority: 'all',
    search: ''
  })
  const [viewMode, setViewMode] = useState<'list' | 'calendar' | 'kanban'>('list')
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'work',
    priority: 'medium' as Task['priority'],
    dueDate: '',
    estimatedTime: 60,
    tags: ''
  })

  // Загрузка данных из localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('task-planner-tasks')
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks))
    }

    const savedCategories = localStorage.getItem('task-planner-categories')
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories))
    }
  }, [])

  // Сохранение задач
  useEffect(() => {
    localStorage.setItem('task-planner-tasks', JSON.stringify(tasks))
  }, [tasks])

  // Сохранение категорий
  useEffect(() => {
    localStorage.setItem('task-planner-categories', JSON.stringify(categories))
  }, [categories])

  const addTask = () => {
    if (newTask.title.trim()) {
      const task: Task = {
        id: Date.now().toString(),
        title: newTask.title,
        description: newTask.description,
        category: newTask.category,
        priority: newTask.priority,
        status: 'todo',
        dueDate: newTask.dueDate,
        createdAt: new Date().toISOString(),
        estimatedTime: newTask.estimatedTime,
        tags: newTask.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      }
      
      setTasks(prev => [...prev, task])
      setNewTask({
        title: '',
        description: '',
        category: 'work',
        priority: 'medium',
        dueDate: '',
        estimatedTime: 60,
        tags: ''
      })
      setShowAddTask(false)
    }
  }

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id 
        ? { 
            ...task, 
            ...updates,
            completedAt: updates.status === 'completed' ? new Date().toISOString() : task.completedAt
          }
        : task
    ))
  }

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id))
  }

  const toggleTaskStatus = (id: string) => {
    const task = tasks.find(t => t.id === id)
    if (task) {
      const newStatus = task.status === 'completed' ? 'todo' : 
                       task.status === 'todo' ? 'in-progress' : 'completed'
      updateTask(id, { status: newStatus })
    }
  }

  const filteredTasks = tasks.filter(task => {
    if (filter.status !== 'all' && task.status !== filter.status) return false
    if (filter.category !== 'all' && task.category !== filter.category) return false
    if (filter.priority !== 'all' && task.priority !== filter.priority) return false
    if (filter.search && !task.title.toLowerCase().includes(filter.search.toLowerCase()) &&
        !task.description.toLowerCase().includes(filter.search.toLowerCase())) return false
    return true
  })

  const getTaskStats = () => {
    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'completed').length
    const inProgress = tasks.filter(t => t.status === 'in-progress').length
    const overdue = tasks.filter(t => 
      t.status !== 'completed' && 
      t.dueDate && 
      new Date(t.dueDate) < new Date()
    ).length
    
    return { total, completed, inProgress, overdue }
  }

  const exportTasks = () => {
    const dataStr = JSON.stringify({ tasks, categories }, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `tasks-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const importTasks = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string)
          if (data.tasks) setTasks(data.tasks)
          if (data.categories) setCategories(data.categories)
        } catch (error) {
          alert('Ошибка при импорте файла')
        }
      }
      reader.readAsText(file)
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const isOverdue = (task: Task) => {
    return task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < new Date()
  }

  const stats = getTaskStats()

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/time" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-blue-400 hover:bg-gray-800'
              : 'text-blue-600 hover:bg-blue-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к инструментам времени
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Планировщик задач
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Управление задачами и планирование времени
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="task-planner"
              toolName="Планировщик задач"
              category="time"
            />
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {stats.total}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Всего задач
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold text-green-500`}>
              {stats.completed}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Выполнено
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold text-orange-500`}>
              {stats.inProgress}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              В работе
            </div>
          </div>
          <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className={`text-2xl font-bold text-red-500`}>
              {stats.overdue}
            </div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Просрочено
            </div>
          </div>
        </div>

        {/* Панель управления */}
        <div className={`p-6 rounded-2xl shadow-lg mb-8 ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => setShowAddTask(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Добавить задачу
              </button>
              
              <div className="flex gap-2">
                <button
                  onClick={exportTasks}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                    theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  Экспорт
                </button>
                
                <label className={`px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-colors ${
                  theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}>
                  <Upload className="w-4 h-4" />
                  Импорт
                  <input
                    type="file"
                    accept=".json"
                    onChange={importTasks}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Фильтры */}
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="text"
                placeholder="Поиск задач..."
                value={filter.search}
                onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                className={`px-3 py-2 rounded-lg border transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
              />
              
              <select
                value={filter.status}
                onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
                className={`px-3 py-2 rounded-lg border transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
              >
                <option value="all">Все статусы</option>
                <option value="todo">К выполнению</option>
                <option value="in-progress">В работе</option>
                <option value="completed">Выполнено</option>
              </select>
              
              <select
                value={filter.category}
                onChange={(e) => setFilter(prev => ({ ...prev, category: e.target.value }))}
                className={`px-3 py-2 rounded-lg border transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
              >
                <option value="all">Все категории</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Список задач */}
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <div className={`text-center py-12 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            } rounded-2xl shadow-lg`}>
              <Calendar className={`w-16 h-16 mx-auto mb-4 ${
                theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
              }`} />
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {tasks.length === 0 ? 'Нет задач. Добавьте первую задачу!' : 'Нет задач, соответствующих фильтрам'}
              </p>
            </div>
          ) : (
            filteredTasks.map(task => {
              const category = categories.find(c => c.id === task.category)
              return (
                <div key={task.id} className={`p-6 rounded-2xl shadow-lg border transition-all ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                } ${isOverdue(task) ? 'border-red-500 border-l-4' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <button
                          onClick={() => toggleTaskStatus(task.id)}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            task.status === 'completed'
                              ? 'bg-green-500 border-green-500 text-white'
                              : task.status === 'in-progress'
                                ? 'bg-orange-500 border-orange-500 text-white'
                                : theme === 'dark'
                                  ? 'border-gray-500 hover:border-blue-500'
                                  : 'border-gray-300 hover:border-blue-500'
                          }`}
                        >
                          {task.status === 'completed' && <Check className="w-4 h-4" />}
                          {task.status === 'in-progress' && <Clock className="w-4 h-4" />}
                        </button>
                        
                        <h3 className={`text-lg font-semibold ${
                          task.status === 'completed' 
                            ? 'line-through text-gray-500' 
                            : theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {task.title}
                        </h3>
                        
                        {category && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {category.icon} {category.name}
                          </span>
                        )}
                        
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          theme === 'dark' 
                            ? priorityColors[task.priority].replace('bg-', 'bg-opacity-20 bg-').replace('text-', 'text-')
                            : priorityColors[task.priority]
                        }`}>
                          <Flag className="w-3 h-3 inline mr-1" />
                          {priorityLabels[task.priority]}
                        </span>
                      </div>
                      
                      {task.description && (
                        <p className={`mb-3 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                        }`}>
                          {task.description}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        {task.dueDate && (
                          <div className={`flex items-center gap-1 ${
                            isOverdue(task) ? 'text-red-500' : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            <Calendar className="w-4 h-4" />
                            {formatDate(task.dueDate)}
                            {isOverdue(task) && ' (просрочено)'}
                          </div>
                        )}
                        
                        <div className={`flex items-center gap-1 ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          <Clock className="w-4 h-4" />
                          {task.estimatedTime} мин
                        </div>
                        
                        {task.tags.length > 0 && (
                          <div className="flex items-center gap-1">
                            <Tag className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                            <div className="flex gap-1">
                              {task.tags.map(tag => (
                                <span key={tag} className={`px-2 py-1 rounded text-xs ${
                                  theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                                }`}>
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => setEditingTask(task)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark' ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => deleteTask(task.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark' ? 'hover:bg-red-900/30 text-red-400' : 'hover:bg-red-50 text-red-600'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Модальное окно добавления задачи */}
        {showAddTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className={`w-full max-w-md p-6 rounded-2xl ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Новая задача
              </h2>
              
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Название задачи"
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                
                <textarea
                  placeholder="Описание (необязательно)"
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border resize-none h-24 transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask(prev => ({ ...prev, category: e.target.value }))}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                  
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value as Task['priority'] }))}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  >
                    <option value="low">Низкий приоритет</option>
                    <option value="medium">Средний приоритет</option>
                    <option value="high">Высокий приоритет</option>
                    <option value="urgent">Срочный</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="datetime-local"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                  
                  <input
                    type="number"
                    placeholder="Время (мин)"
                    value={newTask.estimatedTime}
                    onChange={(e) => setNewTask(prev => ({ ...prev, estimatedTime: Number(e.target.value) }))}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                </div>
                
                <input
                  type="text"
                  placeholder="Теги (через запятую)"
                  value={newTask.tags}
                  onChange={(e) => setNewTask(prev => ({ ...prev, tags: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={addTask}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Добавить
                </button>
                <button
                  onClick={() => setShowAddTask(false)}
                  className={`flex-1 font-semibold py-3 px-6 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}