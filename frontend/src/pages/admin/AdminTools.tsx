import { useState, useEffect } from 'react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '@/stores/adminStore';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { adminFetch } from '@/lib/adminFetch';
import { slugify } from '@/lib/slugify';
import { Plus, Edit, Trash2, Search, Filter, Percent, Divide, BarChart3, Square, CreditCard, Banknote, Receipt, Clock, Coins, Ruler, Thermometer, Gauge, Globe, Weight, Apple, Calendar, Activity, Moon, Droplets, Timer, Bell, Atom, X as XIcon, FlaskConical, Calculator, Zap, FileCode, Palette, Braces, Hash, FileText, AlignLeft, Eraser, User, Key, Radio, MapPin, Monitor, Mic, Camera, Keyboard, Ear, HardDrive, Image, Shirt, CheckSquare, Scale } from 'lucide-react';
import toast from 'react-hot-toast';

// Маппинг иконок инструментов
const iconMap: Record<string, any> = {
  Percent, Divide, BarChart3, Square, CreditCard, Banknote, Receipt, Clock,
  Coins, Ruler, Thermometer, Gauge, Globe, Weight, Apple, Calendar, Activity,
  Moon, Droplets, Timer, Bell, Atom, X: XIcon, FlaskConical, Calculator, Zap,
  FileCode, Palette, Braces, Hash, FileText, AlignLeft, Eraser, User, Key,
  Radio, MapPin, Monitor, Mic, Camera, Keyboard, Ear, HardDrive, Image, Shirt,
  CheckSquare, Scale,
};

interface Tool {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  categoryId: string;
  categoryTitle: string;
}

interface Category {
  id: string;
  title: string;
  slug: string;
}

export default function AdminTools() {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAdminStore();
  const { theme } = useThemeStore();
  
  const [tools, setTools] = useState<Tool[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    description: '',
    icon: '',
    path: '',
    categoryId: '',
  });

  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate('/admin/login');
      return;
    }
    loadCategories();
    loadTools();
  }, [isAuthenticated, token, navigate]);

  const loadCategories = async () => {
    try {
      const response = await adminFetch('/api/admin/categories');

      if (!response.ok) throw new Error('Failed to fetch categories');

      const data = await response.json();
      if (data.success && data.data) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Ошибка загрузки категорий');
    }
  };

  const loadTools = async () => {
    try {
      setLoading(true);
      const response = await adminFetch('/api/admin/tools');

      if (!response.ok) throw new Error('Failed to fetch tools');

      const data = await response.json();
      if (data.success && data.data) {
        setTools(data.data);
      }
    } catch (error) {
      console.error('Error loading tools:', error);
      toast.error('Ошибка загрузки инструментов');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (tool: Tool) => {
    setIsAdding(false);
    setEditingId(tool.id);
    setFormData({
      slug: tool.slug,
      title: tool.title,
      description: tool.description,
      icon: tool.icon,
      path: tool.path,
      categoryId: tool.categoryId,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormData({
      slug: '',
      title: '',
      description: '',
      icon: '',
      path: '',
      categoryId: '',
    });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.description || !formData.categoryId || !formData.path) {
      toast.error('Заполните все обязательные поля (включая путь)');
      return;
    }

    try {
      const path = editingId
        ? `/api/admin/tools/${editingId}`
        : '/api/admin/tools';
      const method = editingId ? 'PUT' : 'POST';

      const response = await adminFetch(path, {
        method,
        body: JSON.stringify({
          slug: editingId ? formData.slug : (formData.slug || slugify(formData.title)),
          title: formData.title,
          description: formData.description,
          icon: formData.icon,
          path: formData.path,
          categoryId: formData.categoryId,
        }),
      });

      if (!response.ok) throw new Error('Failed to save tool');

      toast.success(editingId ? 'Инструмент обновлен' : 'Инструмент создан');
      handleCancelEdit();
      loadTools();
      useCatalogStore.getState().fetchCatalog(true);
    } catch (error) {
      console.error('Error saving tool:', error);
      toast.error('Ошибка сохранения инструмента');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот инструмент?')) return;

    try {
      const response = await adminFetch(`/api/admin/tools/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete tool');

      toast.success('Инструмент удален');
      loadTools();
      useCatalogStore.getState().fetchCatalog(true);
    } catch (error) {
      console.error('Error deleting tool:', error);
      toast.error('Ошибка удаления инструмента');
    }
  };

  const handleAddNew = () => {
    setEditingId(null);
    setIsAdding(true);
    setFormData({
      slug: '',
      title: '',
      description: '',
      icon: '',
      path: '',
      categoryId: categories[0]?.id || '',
    });
  };

  const renderToolForm = (title: string) => (
    <div className={`rounded-xl p-6 shadow ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
        {title}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Slug (URL) *
          </label>
          <input
            type="text"
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            placeholder="percentage-calculator"
            disabled={!!editingId}
            className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          />
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Название *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Калькулятор процентов"
            className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          />
        </div>
        <div className="md:col-span-2">
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Описание *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Описание инструмента"
            rows={3}
            className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          />
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Иконка (emoji)
          </label>
          <input
            type="text"
            value={formData.icon}
            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
            placeholder="📊"
            className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          />
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Путь
          </label>
          <input
            type="text"
            value={formData.path}
            onChange={(e) => setFormData({ ...formData, path: e.target.value })}
            placeholder="/calculators/percentage"
            className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          />
        </div>
        <div className="md:col-span-2">
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Категория *
          </label>
          <select
            value={formData.categoryId}
            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          >
            <option value="">Выберите категорию</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex justify-end space-x-2 mt-4">
        <button
          onClick={handleCancelEdit}
          className={`px-4 py-2 rounded-xl transition-colors ${
            theme === 'dark'
              ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Отмена
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
        >
          Сохранить
        </button>
      </div>
    </div>
  );

  const filteredTools = tools.filter(tool => {
    const matchesSearch = 
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterCategory === 'ALL' || tool.categoryId === filterCategory;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Управление инструментами
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Добавление, редактирование и удаление инструментов
          </p>
        </div>
        <button
          onClick={handleAddNew}
          disabled={isAdding}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Plus className="w-5 h-5" />
          <span>Добавить инструмент</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Всего инструментов
          </p>
          <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {tools.length}
          </p>
        </div>
        {categories.slice(0, 3).map(category => (
          <div key={category.id} className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {category.title}
            </p>
            <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {tools.filter(t => t.categoryId === category.id).length}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className={`rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow`}>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`} />
            <input
              type="text"
              placeholder="Поиск инструментов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={`px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="ALL">Все категории</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isAdding && renderToolForm('Новый инструмент')}
      {editingId && !isAdding && renderToolForm('Редактирование инструмента')}

      {/* Tools Table */}
      <div className={`rounded-xl shadow overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Инструмент
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Категория
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Путь
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Действия
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {filteredTools.map((tool) => (
                <tr key={tool.id} className={theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                        {iconMap[tool.icon] ? (
                          React.createElement(iconMap[tool.icon], { className: 'w-5 h-5 text-gray-600 dark:text-gray-300' })
                        ) : (
                          <span className="text-xl">{tool.icon}</span>
                        )}
                      </div>
                      <div>
                        <div className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {tool.title}
                        </div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          {tool.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {tool.categoryTitle}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                      {tool.path}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(tool)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark'
                            ? 'text-blue-400 hover:bg-blue-900/20'
                            : 'text-blue-600 hover:bg-blue-50'
                        }`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(tool.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark'
                            ? 'text-red-400 hover:bg-red-900/20'
                            : 'text-red-600 hover:bg-red-50'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTools.length === 0 && (
          <div className="text-center py-12">
            <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
              Инструменты не найдены
            </p>
          </div>
        )}
      </div>

      {/* Info */}
      <div className={`rounded-xl p-4 ${theme === 'dark' ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
        <p className={`text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
          Инструменты загружаются из базы данных. Все изменения сохраняются автоматически.
        </p>
      </div>
    </div>
  );
}
