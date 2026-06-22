export type SubscriptionStatus = 'FREE' | 'PREMIUM' | 'PRO';

export interface SubscriptionLimits {
  historyLimit: number;
  favoritesLimit: number;
  showAds: boolean;
  canExportPDF: boolean;
  hasAPI: boolean;
  hasAnalytics: boolean;
}

export const SUBSCRIPTION_LIMITS: Record<SubscriptionStatus, SubscriptionLimits> = {
  FREE: {
    historyLimit: 10,
    favoritesLimit: 5,
    showAds: true,
    canExportPDF: false,
    hasAPI: false,
    hasAnalytics: false,
  },
  PREMIUM: {
    historyLimit: 100,
    favoritesLimit: 50,
    showAds: false,
    canExportPDF: true,
    hasAPI: false,
    hasAnalytics: false,
  },
  PRO: {
    historyLimit: -1, // unlimited
    favoritesLimit: -1, // unlimited
    showAds: false,
    canExportPDF: true,
    hasAPI: true,
    hasAnalytics: true,
  },
};

export function getSubscriptionLimits(status: SubscriptionStatus): SubscriptionLimits {
  return SUBSCRIPTION_LIMITS[status];
}

export function canAddToFavorites(
  currentCount: number,
  subscriptionStatus: SubscriptionStatus
): boolean {
  const limits = getSubscriptionLimits(subscriptionStatus);
  if (limits.favoritesLimit === -1) return true;
  return currentCount < limits.favoritesLimit;
}

export function canAddToHistory(
  currentCount: number,
  subscriptionStatus: SubscriptionStatus
): boolean {
  const limits = getSubscriptionLimits(subscriptionStatus);
  if (limits.historyLimit === -1) return true;
  return currentCount < limits.historyLimit;
}

export function getHistoryToKeep(
  subscriptionStatus: SubscriptionStatus
): number {
  const limits = getSubscriptionLimits(subscriptionStatus);
  return limits.historyLimit;
}

export function getFavoritesLimit(
  subscriptionStatus: SubscriptionStatus
): number {
  const limits = getSubscriptionLimits(subscriptionStatus);
  return limits.favoritesLimit;
}
