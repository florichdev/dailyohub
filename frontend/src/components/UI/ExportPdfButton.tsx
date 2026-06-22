import { FileDown } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { getSubscriptionLimits, SubscriptionStatus } from '../../utils/subscriptionLimits';

interface ExportPdfButtonProps {
  title: string;
  contentId: string;
  className?: string;
}

export default function ExportPdfButton({ title, contentId, className = '' }: ExportPdfButtonProps) {
  const { user, isAuthenticated } = useAuthStore();
  const status = (isAuthenticated && user?.subscriptionStatus
    ? user.subscriptionStatus
    : 'FREE') as SubscriptionStatus;
  const canExport = getSubscriptionLimits(status).canExportPDF;

  if (!canExport) return null;

  const handleExport = () => {
    const el = document.getElementById(contentId);
    if (!el) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html><head><title>${title}</title>
      <style>
        body { font-family: system-ui, sans-serif; padding: 24px; color: #111; }
        h1 { font-size: 1.25rem; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; }
        td, th { border: 1px solid #ddd; padding: 8px; text-align: left; }
      </style></head><body>
      <h1>${title}</h1>
      ${el.innerHTML}
      <p style="margin-top:24px;font-size:12px;color:#666;">DailyoHub — ${new Date().toLocaleString('ru-RU')}</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className={`inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 ${className}`}
    >
      <FileDown className="w-4 h-4" />
      Экспорт PDF
    </button>
  );
}
