import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';

/**
 * Получить общую статистику для dashboard
 * GET /api/admin/dashboard/stats
 */
export async function getDashboardStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Получаем общую статистику
    const [
      totalUsers,
      activeUsers,
      bannedUsers,
      adminUsers,
      totalCalculations,
      totalFavorites,
      verifiedUsers,
      totalTransactions,
      successfulTransactions,
      testTransactions,
      totalRevenue,
      freeUsers,
      premiumUsers,
      proUsers,
      popularTools
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.count({ where: { status: 'BANNED' } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.calculation.count(),
      prisma.favorite.count(),
      prisma.user.count({ where: { emailVerified: true } }),
      prisma.transaction.count(),
      prisma.transaction.count({ where: { status: 'succeeded' } }),
      prisma.transaction.count({ where: { isTestMode: true } }),
      prisma.transaction.aggregate({
        where: { status: 'succeeded' },
        _sum: { amount: true }
      }),
      prisma.user.count({ where: { subscriptionStatus: 'FREE' } }),
      prisma.user.count({ where: { subscriptionStatus: 'PREMIUM' } }),
      prisma.user.count({ where: { subscriptionStatus: 'PRO' } }),
      prisma.calculation.groupBy({
        by: ['toolName'],
        _count: { toolName: true },
        orderBy: { _count: { toolName: 'desc' } },
        take: 5
      })
    ]);

    // Получаем последних зарегистрированных пользователей
    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        username: true,
        displayName: true,
        avatar: true,
        role: true,
        status: true,
        createdAt: true
      }
    });

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          banned: bannedUsers,
          admins: adminUsers,
          verified: verifiedUsers
        },
        activity: {
          totalCalculations,
          totalFavorites
        },
        transactions: {
          total: totalTransactions,
          successful: successfulTransactions,
          test: testTransactions,
          revenue: totalRevenue._sum.amount || 0
        },
        subscriptions: {
          free: freeUsers,
          premium: premiumUsers,
          pro: proUsers
        },
        popularTools: popularTools.map((tool) => ({
          name: tool.toolName,
          count: tool._count.toolName
        })),
        recentUsers
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Получить график регистраций пользователей
 * GET /api/admin/dashboard/registrations
 */
export async function getRegistrationStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period as string);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Получаем пользователей за период
    const users = await prisma.user.findMany({
      where: {
        createdAt: { gte: startDate }
      },
      select: {
        createdAt: true
      },
      orderBy: { createdAt: 'asc' }
    });

    // Группируем по дням
    const registrationsByDay: Record<string, number> = {};
    
    users.forEach(user => {
      const date = user.createdAt.toISOString().split('T')[0];
      registrationsByDay[date] = (registrationsByDay[date] || 0) + 1;
    });

    // Формируем массив для графика
    const chartData = Object.entries(registrationsByDay).map(([date, count]) => ({
      date,
      count
    }));

    res.json({
      success: true,
      data: {
        period: days,
        total: users.length,
        chartData
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Получить последние действия пользователей
 * GET /api/admin/dashboard/activity
 */
export async function getRecentActivity(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { limit = '20' } = req.query;

    const recentCalculations = await prisma.calculation.findMany({
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        recentCalculations
      }
    });
  } catch (error) {
    next(error);
  }
}
