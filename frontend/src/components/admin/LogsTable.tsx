import { useThemeStore } from '@/stores/useThemeStore';

interface Log {
  id: string;
  adminId: string;
  action: string;
  targetId: string | null;
  details: any;
  createdAt: string;
  admin?: {
    id: string;
    username: string;
    displayName: string | null;
  };
}

interface LogsTableProps {
  logs: Log[];
}

export default function LogsTable({ logs }: LogsTableProps) {
  const { theme } = useThemeStore();
  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      UPDATE_USER_ROLE: 'Изменение роли',
      UPDATE_USER_STATUS: 'Изменение статуса',
      UPDATE_USER_SUBSCRIPTION: 'Изменение подписки',
      DELETE_USER: 'Удаление пользователя',
      CREATE_CATEGORY: 'Создание категории',
      UPDATE_CATEGORY: 'Обновление категории',
      DELETE_CATEGORY: 'Удаление категории',
      CREATE_TOOL: 'Создание инструмента',
      UPDATE_TOOL: 'Обновление инструмента',
      DELETE_TOOL: 'Удаление инструмента'
    };
    return labels[action] || action;
  };

  const getActionColor = (action: string) => {
    if (theme === 'dark') {
      if (action.includes('DELETE')) return 'text-red-400 bg-red-900/30';
      if (action.includes('CREATE')) return 'text-green-400 bg-green-900/30';
      if (action.includes('UPDATE')) return 'text-blue-400 bg-blue-900/30';
      return 'text-gray-400 bg-gray-700';
    }
    if (action.includes('DELETE')) return 'text-red-600 bg-red-50';
    if (action.includes('CREATE')) return 'text-green-600 bg-green-50';
    if (action.includes('UPDATE')) return 'text-blue-600 bg-blue-50';
    return 'text-gray-600 bg-gray-50';
  };

  if (logs.length === 0) {
    return (
      <div className={`rounded-lg shadow p-8 text-center ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>
          Логи не найдены
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-lg shadow overflow-hidden ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-white'
    }`}>
      <div className="overflow-x-auto">
        <table className={`min-w-full divide-y ${
          theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'
        }`}>
          <thead className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}>
            <tr>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Дата и время
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Администратор
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Действие
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>
                Детали
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${
            theme === 'dark' ? 'bg-gray-800 divide-gray-700' : 'bg-white divide-gray-200'
          }`}>
            {logs.map((log) => (
              <tr key={log.id} className={theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                }`}>
                  {new Date(log.createdAt).toLocaleString('ru-RU')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                  }`}>
                    {log.admin?.displayName || log.admin?.username || 'Неизвестно'}
                  </div>
                  {log.admin?.username && (
                    <div className={`text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>@{log.admin.username}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                    {getActionLabel(log.action)}
                  </span>
                </td>
                <td className={`px-6 py-4 text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {log.details && (
                    <div className="max-w-md">
                      {Object.entries(log.details).map(([key, value]) => (
                        <div key={key} className="mb-1">
                          <span className="font-medium">{key}:</span>{' '}
                          {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                        </div>
                      ))}
                    </div>
                  )}
                  {log.targetId && (
                    <div className={`text-xs mt-1 ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      ID: {log.targetId}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
