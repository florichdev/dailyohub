export const SUBSCRIPTION_LIMITS = {
  FREE: { historyLimit: 10, favoritesLimit: 5 },
  PREMIUM: { historyLimit: 100, favoritesLimit: 50 },
  PRO: { historyLimit: -1, favoritesLimit: -1 },
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_LIMITS;

export function getLimitsForStatus(status: string) {
  return SUBSCRIPTION_LIMITS[status as SubscriptionTier] ?? SUBSCRIPTION_LIMITS.FREE;
}
