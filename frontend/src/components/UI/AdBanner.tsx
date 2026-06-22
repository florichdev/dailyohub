import { useEffect, useRef } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { getSubscriptionLimits, SubscriptionStatus } from '../../utils/subscriptionLimits';

declare global {
  interface Window {
    yaContextCb?: Array<() => void>;
    Ya?: {
      Context: {
        AdvManager: {
          render: (config: { blockId: string; renderTo: string }) => void;
        };
      };
    };
  }
}

const BLOCK_IDS: Record<string, string | undefined> = {
  large: import.meta.env.VITE_YANDEX_RTB_BLOCK_LARGE,
  medium: import.meta.env.VITE_YANDEX_RTB_BLOCK_MEDIUM,
  small: import.meta.env.VITE_YANDEX_RTB_BLOCK_SMALL,
};

const SIZES: Record<string, string> = {
  large: 'min-h-[250px]',
  medium: 'min-h-[200px]',
  small: 'min-h-[120px]',
};

interface AdBannerProps {
  size?: 'large' | 'medium' | 'small';
  position?: string;
  className?: string;
}

function loadYandexScript() {
  if (document.getElementById('yandex-rtb-script')) return;
  const script = document.createElement('script');
  script.id = 'yandex-rtb-script';
  script.src = 'https://yandex.ru/ads/system/context.js';
  script.async = true;
  document.head.appendChild(script);
}

export default function AdBanner({ size = 'medium', position = 'default', className = '' }: AdBannerProps) {
  const { user, isAuthenticated } = useAuthStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedRef = useRef(false);

  const status = (isAuthenticated && user?.subscriptionStatus
    ? user.subscriptionStatus
    : 'FREE') as SubscriptionStatus;
  const showAds = getSubscriptionLimits(status).showAds;

  const blockId = BLOCK_IDS[size];
  const containerId = `yandex_rtb_${size}_${position}`.replace(/[^a-zA-Z0-9_]/g, '_');

  useEffect(() => {
    if (!showAds || !blockId || renderedRef.current) return;

    loadYandexScript();
    window.yaContextCb = window.yaContextCb || [];
    window.yaContextCb.push(() => {
      if (renderedRef.current || !containerRef.current) return;
      renderedRef.current = true;
      window.Ya?.Context.AdvManager.render({
        blockId,
        renderTo: containerId,
      });
    });
  }, [showAds, blockId, containerId]);

  if (!showAds) return null;

  if (!blockId) {
    return (
      <div
        className={`${SIZES[size]} flex items-center justify-center rounded-lg border border-dashed border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-sm text-gray-500 dark:text-gray-400 ${className}`}
      >
        Рекламный блок (будет реализован после одобрения РСЯ)
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      id={containerId}
      className={`${SIZES[size]} ${className}`}
      aria-label="Реклама"
    />
  );
}
