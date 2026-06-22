import { create } from 'zustand';
import { Category, Tool } from '@/types';
import { CATEGORIES as STATIC_CATEGORIES } from '@/config/tools';
import { API_URL } from '@/lib/apiUrl';

interface CatalogState {
  categories: Category[];
  loaded: boolean;
  loading: boolean;
  source: 'static' | 'api';
  error: string | null;
  fetchCatalog: (force?: boolean) => Promise<void>;
  getAllTools: () => Tool[];
  getFeaturedTools: () => Tool[];
  getCategoryById: (id: string) => Category | undefined;
  findTool: (toolId: string) => Tool | undefined;
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  categories: STATIC_CATEGORIES,
  loaded: false,
  loading: false,
  source: 'static',
  error: null,

  fetchCatalog: async (force = false) => {
    if (get().loading) return;
    if (get().loaded && !force) return;
    set({ loading: true, error: null });

    try {
      const res = await fetch(`${API_URL}/api/catalog`);
      if (!res.ok) {
        throw new Error(`Catalog API error: ${res.status}`);
      }
      const data = await res.json();

      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        set({ categories: data.data, loaded: true, source: 'api', error: null });
      } else {
        set({ loaded: true, source: 'static', error: 'Пустой ответ каталога' });
      }
    } catch (err) {
      console.error('Catalog fetch error:', err);
      set({
        loaded: true,
        source: 'static',
        error: 'Не удалось загрузить каталог с сервера',
      });
    } finally {
      set({ loading: false });
    }
  },

  getAllTools: () => get().categories.flatMap((c) => c.tools),

  getFeaturedTools: () => get().getAllTools().filter((t) => t.featured),

  getCategoryById: (id) => get().categories.find((c) => c.id === id),

  findTool: (toolId) => get().getAllTools().find((t) => t.id === toolId),
}));
