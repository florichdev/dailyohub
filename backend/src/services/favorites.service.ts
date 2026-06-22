import { prisma } from '../lib/prisma.js';
import { ErrorCode, createError } from '../types/errors.js';
import { getLimitsForStatus } from '../config/subscription-limits.js';

interface AddFavoriteData {
  toolId: string;
  toolName: string;
  category: string;
}

class FavoritesService {
  /**
   * Get user favorites
   */
  async getFavorites(userId: string) {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return favorites;
  }

  /**
   * Get favorites stats
   */
  async getFavoritesStats(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionStatus: true },
    });

    if (!user) {
      throw createError(ErrorCode.NOT_FOUND, 'Пользователь не найден', 404);
    }

    const count = await prisma.favorite.count({
      where: { userId },
    });

    const limit = getLimitsForStatus(user.subscriptionStatus).favoritesLimit;

    return {
      count,
      limit: limit === -1 ? 'unlimited' : limit,
      subscriptionStatus: user.subscriptionStatus,
    };
  }

  /**
   * Add favorite
   */
  async addFavorite(userId: string, data: AddFavoriteData) {
    const { toolId, toolName, category } = data;

    // Получаем пользователя для проверки лимита
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionStatus: true },
    });

    if (!user) {
      throw createError(ErrorCode.NOT_FOUND, 'Пользователь не найден', 404);
    }

    // Проверяем лимит
    const currentCount = await prisma.favorite.count({
      where: { userId },
    });

    const limit = getLimitsForStatus(user.subscriptionStatus).favoritesLimit;
    
    if (limit !== -1 && currentCount >= limit) {
      throw createError(
        ErrorCode.FORBIDDEN,
        `Достигнут лимит избранных инструментов для подписки ${user.subscriptionStatus}. Максимум: ${limit}`,
        403
      );
    }

    // Check if already exists
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_toolId: {
          userId,
          toolId,
        },
      },
    });

    if (existing) {
      throw createError(
        ErrorCode.VALIDATION_ERROR,
        'Инструмент уже в избранном',
        400
      );
    }

    const favorite = await prisma.favorite.create({
      data: {
        userId,
        toolId,
        toolName,
        category,
      },
    });

    return favorite;
  }

  /**
   * Remove favorite by ID
   */
  async removeFavorite(userId: string, favoriteId: string) {
    const favorite = await prisma.favorite.findUnique({
      where: { id: favoriteId },
    });

    if (!favorite) {
      throw createError(
        ErrorCode.NOT_FOUND,
        'Избранное не найдено',
        404
      );
    }

    if (favorite.userId !== userId) {
      throw createError(
        ErrorCode.FORBIDDEN,
        'Нет доступа',
        403
      );
    }

    await prisma.favorite.delete({
      where: { id: favoriteId },
    });
  }

  /**
   * Remove favorite by toolId
   */
  async removeFavoriteByToolId(userId: string, toolId: string) {
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_toolId: {
          userId,
          toolId,
        },
      },
    });

    if (!favorite) {
      throw createError(
        ErrorCode.NOT_FOUND,
        'Избранное не найдено',
        404
      );
    }

    await prisma.favorite.delete({
      where: {
        userId_toolId: {
          userId,
          toolId,
        },
      },
    });
  }

  /**
   * Check if tool is favorite
   */
  async isFavorite(userId: string, toolId: string): Promise<boolean> {
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_toolId: {
          userId,
          toolId,
        },
      },
    });

    return !!favorite;
  }
}

export const favoritesService = new FavoritesService();
