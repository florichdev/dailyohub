import { prisma } from '../lib/prisma.js';
import { ErrorCode, createError } from '../types/errors.js';
import { getLimitsForStatus } from '../config/subscription-limits.js';

interface AddCalculationData {
  toolType: string;
  toolName: string;
  inputs: any;
  results: any;
}

class HistoryService {
  async getHistory(userId: string, limit?: number) {
    const calculations = await prisma.calculation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return calculations.map(calc => ({
      ...calc,
      inputs: JSON.parse(calc.inputs),
      results: JSON.parse(calc.results),
    }));
  }

  async getHistoryStats(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionStatus: true },
    });

    if (!user) {
      throw createError(ErrorCode.NOT_FOUND, 'Пользователь не найден', 404);
    }

    const count = await prisma.calculation.count({ where: { userId } });
    const limit = getLimitsForStatus(user.subscriptionStatus).historyLimit;

    return {
      count,
      limit: limit === -1 ? 'unlimited' : limit,
      subscriptionStatus: user.subscriptionStatus,
    };
  }

  async addCalculation(userId: string, data: AddCalculationData) {
    const { toolType, toolName, inputs, results } = data;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionStatus: true },
    });

    if (!user) {
      throw createError(ErrorCode.NOT_FOUND, 'Пользователь не найден', 404);
    }

    const limit = getLimitsForStatus(user.subscriptionStatus).historyLimit;

    if (limit !== -1) {
      const currentCount = await prisma.calculation.count({ where: { userId } });
      if (currentCount >= limit) {
        const oldest = await prisma.calculation.findMany({
          where: { userId },
          orderBy: { createdAt: 'asc' },
          take: currentCount - limit + 1,
          select: { id: true },
        });
        if (oldest.length > 0) {
          await prisma.calculation.deleteMany({
            where: { id: { in: oldest.map((c) => c.id) } },
          });
        }
      }
    }

    const calculation = await prisma.calculation.create({
      data: {
        userId,
        toolType,
        toolName,
        inputs: JSON.stringify(inputs),
        results: JSON.stringify(results),
      },
    });

    return {
      ...calculation,
      inputs: JSON.parse(calculation.inputs),
      results: JSON.parse(calculation.results),
    };
  }

  async deleteCalculation(userId: string, calculationId: string) {
    const calculation = await prisma.calculation.findUnique({
      where: { id: calculationId },
    });

    if (!calculation) {
      throw createError(ErrorCode.NOT_FOUND, 'Расчет не найден', 404);
    }

    if (calculation.userId !== userId) {
      throw createError(ErrorCode.FORBIDDEN, 'Нет доступа', 403);
    }

    await prisma.calculation.delete({ where: { id: calculationId } });
  }

  async clearHistory(userId: string) {
    await prisma.calculation.deleteMany({ where: { userId } });
  }
}

export const historyService = new HistoryService();
