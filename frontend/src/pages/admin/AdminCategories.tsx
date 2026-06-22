import { useState, useEffect } from 'react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '@/stores/adminStore';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { adminFetch } from '@/lib/adminFetch';
import { slugify } from '@/lib/slugify';
import { Plus, Edit, Trash2, GripVertical, Calculator, ArrowLeftRight, Heart, Clock, GraduationCap, Code, Type, Wifi, Target, FolderOpen, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

// Маппинг иконок
const iconMap: Record<string, any> = {
  Calculator,
  ArrowLeftRight,
  Heart,
  Clock,
  GraduationCap,
  Code,
  Type,
  Wifi,
  Target,
  FolderOpen,
  BookOpen,
};

interface Category {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  toolsCount: number;
}

export default function AdminCategories() {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAdminStore();
  const { theme } = useThemeStore();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    description: '',
    icon: '',
    color: 'bg-blue-500',
  });

  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate('/admin/login');
      return;
    }
    loadCategories();
  }, [isAuthenticated, token, navigate]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await adminFetch('/api/admin/categories');

      if (!response.ok) throw new Error('Failed to fetch categories');

      const data = await response.json();
      if (data.success && data.data) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Ошибка загрузки категорий');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category: Category) => {
    setIsAdding(false);
    setEditingId(category.id);
    setFormData({
      slug: category.slug,
      title: category.title,
      description: category.description,
      icon: category.icon,
      color: category.color,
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
      color: 'bg-blue-500',
    });
  };

  const persistOrder = async (ordered: Category[]) => {
    try {
      const results = await Promise.all(
        ordered.map((cat, index) =>
          adminFetch(`/api/admin/categories/${cat.id}`, {
            method: 'PUT',
            body: JSON.stringify({ order: index }),
          })
        )
      );
      if (results.some((r) => !r.ok)) {
        throw new Error('Failed to save order');
      }
      toast.success('Порядок категорий обновлён');
    } catch (error) {
      console.error('Error saving order:', error);
      toast.error('Ошибка сохранения порядка');
      loadCategories();
    }
  };

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex) return;
    const updated = [...categories];
    const [moved] = updated.splice(dragIndex, 1);
    updated.splice(targetIndex, 0, moved);
    setCategories(updated);
    setDragIndex(targetIndex);
  };

  const handleDragEnd = async () => {
    if (dragIndex !== null) {
      await persistOrder(categories);
    }
    setDragIndex(null);
  };

  const handleSave = async () => {
    if (!formData.title || !formData.description) {
      toast.error('Заполните все поля');
      return;
    }

    try {
      const path = editingId
        ? `/api/admin/categories/${editingId}`
        : '/api/admin/categories';
      const method = editingId ? 'PUT' : 'POST';

      const response = await adminFetch(path, {
        method,
        body: JSON.stringify({
          slug: editingId ? formData.slug : (formData.slug || slugify(formData.title)),
          title: formData.title,
          description: formData.description,
          icon: formData.icon,
          color: formData.color,
        }),
      });

      if (!response.ok) throw new Error('Failed to save category');

      toast.success(editingId ? 'Категория обновлена' : 'Категория создана');
      handleCancelEdit();
      loadCategories();
      useCatalogStore.getState().fetchCatalog(true);
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error('Ошибка сохранения категории');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту категорию?')) return;

    try {
      const response = await adminFetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error?.message || 'Failed to delete category');
      }

      toast.success('Категория удалена');
      loadCategories();
      useCatalogStore.getState().fetchCatalog(true);
    } catch (error: any) {
      console.error('Error deleting category:', error);
      toast.error(error.message || 'Ошибка удаления категории');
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
      color: 'bg-blue-500',
    });
  };

  const colorOptions = [
    { value: 'bg-blue-500', label: 'Синий' },
    { value: 'bg-green-500', label: 'Зеленый' },
    { value: 'bg-red-500', label: 'Красный' },
    { value: 'bg-yellow-500', label: 'Желтый' },
    { value: 'bg-purple-500', label: 'Фиолетовый' },
    { value: 'bg-pink-500', label: 'Розовый' },
    { value: 'bg-indigo-500', label: 'Индиго' },
    { value: 'bg-orange-500', label: 'Оранжевый' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Управление категориями
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Добавление, редактирование и удаление категорий инструментов
          </p>
        </div>
        <button
          onClick={handleAddNew}
          disabled={isAdding}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Plus className="w-5 h-5" />
          <span>Добавить категорию</span>
        </button>
      </div>

      {/* Add New Form */}
      {isAdding && (
        <div className={`rounded-xl p-6 shadow ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Новая категория
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Slug (URL)
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="calculators"
                className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Название
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Калькуляторы"
                className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div className="md:col-span-2">
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Описание
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Описание категории"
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
                placeholder="🧮"
                className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Цвет
              </label>
              <select
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {colorOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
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
      )}

      {/* Categories List */}
      <div className="grid grid-cols-1 gap-4">
        {categories.map((category, index) => (
          <div
            key={category.id}
            draggable={editingId !== category.id}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={`rounded-xl p-6 shadow ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} ${
              dragIndex === index ? 'ring-2 ring-blue-500' : ''
            }`}
          >
            {editingId === category.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Название
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Цвет
                    </label>
                    <select
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      {colorOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Описание
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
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
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div
                    className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
                    title="Перетащите для изменения порядка"
                  >
                    <GripVertical className="w-5 h-5" />
                  </div>
                  <div className={`w-12 h-12 ${category.color} rounded-xl flex items-center justify-center`}>
                    {iconMap[category.icon] ? (
                      React.createElement(iconMap[category.icon], { className: 'w-6 h-6 text-white' })
                    ) : (
                      <span className="text-2xl">{category.icon}</span>
                    )}
                  </div>
                  <div>
                    <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {category.title}
                    </h3>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {category.description}
                    </p>
                    <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                      Инструментов: {category.toolsCount}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(category)}
                    className={`p-2 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'text-blue-400 hover:bg-blue-900/20'
                        : 'text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'text-red-400 hover:bg-red-900/20'
                        : 'text-red-600 hover:bg-red-50'
                    }`}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Info */}
      <div className={`rounded-xl p-4 ${theme === 'dark' ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
        <p className={`text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
          ✅ Категории загружаются из базы данных. Все изменения сохраняются автоматически.
        </p>
      </div>
    </div>
  );
}
