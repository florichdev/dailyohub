import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History as HistoryIcon, Trash2, Calculator } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { historyService, Calculation } from '../services/historyService';
import { getSubscriptionLimits, SubscriptionStatus } from '../utils/subscriptionLimits';

export default function History() {
  const { token, user } = useAuthStore();
  const [items, setItems] = useState<Calculation[]>([]);
  const [stats, setStats] = useState<{ count: number; limit: number | 'unlimited' } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const status = (user?.subscriptionStatus || 'FREE') as SubscriptionStatus;
  const limits = getSubscriptionLimits(status);

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const [historyRes, statsRes] = await Promise.all([
          historyService.getHistory(token),
          historyService.getStats(token),
        ]);
        setItems(historyRes.data || []);
        if (statsRes.data) setStats(statsRes.data);
      } catch {
        setError('Не удалось загрузить историю');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      await historyService.deleteCalculation(id, token);
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (stats) setStats({ ...stats, count: Math.max(0, stats.count - 1) });
    } catch {
      setError('Не удалось удалить запись');
    }
  };

  const handleClear = async () => {
    if (!token || !confirm('Очистить всю историю расчётов?')) return;
    try {
      await historyService.clearHistory(token);
      setItems([]);
      if (stats) setStats({ ...stats, count: 0 });
    } catch {
      setError('Не удалось очистить историю');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <HistoryIcon className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">История расчётов</h1>
              {stats && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stats.count} / {stats.limit === 'unlimited' ? '∞' : stats.limit} записей
                  {limits.historyLimit !== -1 && ` (тариф ${status})`}
                </p>
              )}
            </div>
          </div>
          {items.length > 0 && (
            <button
              onClick={handleClear}
              className="text-sm text-red-600 hover:text-red-700 dark:text-red-400"
            >
              Очистить всё
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <Calculator className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 mb-4">История пуста</p>
            <Link to="/" className="text-blue-600 hover:underline">
              Перейти к инструментам
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{item.toolName}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {new Date(item.createdAt).toLocaleString('ru-RU')}
                    </p>
                    <pre className="mt-2 text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/50 p-2 rounded overflow-x-auto">
                      {JSON.stringify(item.results, null, 2)}
                    </pre>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-400 hover:text-red-600 shrink-0"
                    title="Удалить"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
