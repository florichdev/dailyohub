import { useCallback } from 'react';
import { useAuthStore } from '../stores/useAuthStore';
import { historyService } from '../services/historyService';
import { getSubscriptionLimits, SubscriptionStatus } from '../utils/subscriptionLimits';

export function useSaveHistory(toolType: string, toolName: string) {
  const { isAuthenticated, token, user } = useAuthStore();

  const save = useCallback(
    async (inputs: Record<string, unknown>, results: Record<string, unknown>) => {
      if (!isAuthenticated || !token) return;

      const status = (user?.subscriptionStatus || 'FREE') as SubscriptionStatus;
      const limits = getSubscriptionLimits(status);
      if (limits.historyLimit === 0) return;

      try {
        await historyService.addCalculation(toolType, toolName, inputs, results, token);
      } catch {
        // Не блокируем работу калькулятора при ошибке сохранения
      }
    },
    [isAuthenticated, token, toolType, toolName, user?.subscriptionStatus]
  );

  return { save, canSave: isAuthenticated && !!token };
}
