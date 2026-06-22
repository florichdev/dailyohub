import { ReactNode } from 'react';
import Breadcrumbs from '../UI/Breadcrumbs';
import AdBanner from '../UI/AdBanner';

interface ToolPageLayoutProps {
  category: string;
  categoryPath: string;
  toolName: string;
  children: ReactNode;
  sidebar?: ReactNode;
}

export default function ToolPageLayout({
  category,
  categoryPath,
  toolName,
  children,
  sidebar,
}: ToolPageLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Breadcrumbs
          items={[
            { label: 'Главная', path: '/' },
            { label: category, path: categoryPath },
            { label: toolName },
          ]}
        />

        <div className="mt-4 mb-6">
          <AdBanner size="large" position="top" />
        </div>

        <div className={sidebar ? 'grid lg:grid-cols-3 gap-6' : ''}>
          <div className={sidebar ? 'lg:col-span-2' : ''}>{children}</div>
          {sidebar && <aside className="space-y-4">{sidebar}</aside>}
        </div>

        <div className="mt-8">
          <AdBanner size="medium" position="bottom" />
        </div>
      </div>
    </div>
  );
}
