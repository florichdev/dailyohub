import { useState } from 'react';
import { useAdminLogs } from '../../hooks/admin/useAdminLogs';
import LogsTable from '../../components/admin/LogsTable';
import LogsFilters from '../../components/admin/LogsFilters';
import Pagination from '../../components/admin/Pagination';
import { AlertCircle, RefreshCw, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportToExcel, formatLogsForExport } from '@/utils/excelExport';
import { useThemeStore } from '@/stores/useThemeStore';

export default function AdminLogs() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { theme } = useThemeStore();

  const { logs, pagination, loading, error, refetch } = useAdminLogs({
    page,
    limit: 50,
    action: action || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const handleReset = () => {
    setAction('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleExport = () => {
    if (logs.length === 0) {
      toast.error('Нет данных для экспорта');
      return;
    }
    const formattedData = formatLogsForExport(logs);
    exportToExcel(formattedData, 'admin_logs');
    toast.success('Данные экспортированы');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Логи действий
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            История всех действий администраторов
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex-1 sm:flex-initial justify-center"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Экспорт</span>
          </button>
          <button
            onClick={refetch}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors flex-1 sm:flex-initial justify-center ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Обновить</span>
          </button>
        </div>
      </div>

      <LogsFilters
        action={action}
        startDate={startDate}
        endDate={endDate}
        onActionChange={(v) => { setAction(v); setPage(1); }}
        onStartDateChange={(v) => { setStartDate(v); setPage(1); }}
        onEndDateChange={(v) => { setEndDate(v); setPage(1); }}
        onReset={handleReset}
      />

      {error && (
        <div className={`rounded-lg p-4 flex items-start gap-3 border ${
          theme === 'dark' ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'
        }`}>
          <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
            theme === 'dark' ? 'text-red-400' : 'text-red-600'
          }`} />
          <div className="flex-1">
            <p className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-800'}`}>{error}</p>
            <button
              onClick={refetch}
              className={`mt-2 text-sm font-medium ${
                theme === 'dark' ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
              }`}
            >
              Попробовать снова
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      )}

      {!loading && !error && (
        <>
          <LogsTable logs={logs} />
          {pagination && pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
