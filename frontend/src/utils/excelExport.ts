/**
 * Утилита для экспорта данных в Excel с правильной кодировкой UTF-8
 */

export function exportToExcel(data: any[], filename: string, headers?: string[]) {
  if (!data || data.length === 0) {
    alert('Нет данных для экспорта');
    return;
  }

  // Получаем заголовки из первого объекта или используем переданные
  const keys = headers || Object.keys(data[0]);
  
  // Создаем CSV контент
  let csvContent = '\uFEFF'; // BOM для UTF-8
  
  // Добавляем заголовки
  csvContent += keys.join(';') + '\n';
  
  // Добавляем данные
  data.forEach(row => {
    const values = keys.map(key => {
      let value = row[key];
      
      // Обработка различных типов данных
      if (value === null || value === undefined) {
        return '';
      }
      
      // Преобразуем даты
      if (value instanceof Date) {
        value = value.toLocaleDateString('ru-RU');
      }
      
      // Преобразуем объекты в строку
      if (typeof value === 'object') {
        value = JSON.stringify(value);
      }
      
      // Экранируем кавычки и оборачиваем в кавычки если есть спецсимволы
      value = String(value).replace(/"/g, '""');
      if (value.includes(';') || value.includes('\n') || value.includes('"')) {
        value = `"${value}"`;
      }
      
      return value;
    });
    
    csvContent += values.join(';') + '\n';
  });
  
  // Создаем Blob с правильной кодировкой
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Создаем ссылку для скачивания
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Форматирует данные пользователей для экспорта
 */
export function formatUsersForExport(users: any[]) {
  return users.map(user => ({
    'ID': user.id,
    'Имя пользователя': user.username,
    'Отображаемое имя': user.displayName || '-',
    'Email': user.email || '-',
    'Роль': user.role === 'ADMIN' ? 'Администратор' : 'Пользователь',
    'Статус': user.status === 'ACTIVE' ? 'Активен' : user.status === 'BANNED' ? 'Заблокирован' : 'Приостановлен',
    'Подписка': user.subscriptionStatus === 'PRO' ? 'Pro' : user.subscriptionStatus === 'PREMIUM' ? 'Premium' : 'Free',
    'Дата регистрации': user.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : '-',
  }));
}

/**
 * Форматирует данные подписок для экспорта
 */
export function formatSubscriptionsForExport(users: any[]) {
  return users.map(user => ({
    'Имя пользователя': user.username,
    'Отображаемое имя': user.displayName || '-',
    'Email': user.email || '-',
    'Подписка': user.subscriptionStatus === 'PRO' ? 'Pro' : user.subscriptionStatus === 'PREMIUM' ? 'Premium' : 'Free',
    'Дата регистрации': user.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : '-',
  }));
}

/**
 * Форматирует данные логов для экспорта
 */
export function formatLogsForExport(logs: any[]) {
  return logs.map(log => ({
    'ID': log.id,
    'Администратор': log.adminId,
    'Действие': log.action,
    'Цель': log.targetId || '-',
    'Детали': log.details || '-',
    'Дата': log.createdAt ? new Date(log.createdAt).toLocaleString('ru-RU') : '-',
  }));
}
