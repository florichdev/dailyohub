import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { logAdminAction } from '../services/admin-log.service.js';
import { BadRequestError, NotFoundError } from '../types/errors.js';

/**
 * Получить список всех пользователей с фильтрами и пагинацией
 * GET /api/admin/users
 */
export async function getUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      page = '1',
      limit = '20',
      search = '',
      role,
      status,
      subscriptionStatus,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const allowedSortFields = ['createdAt', 'username', 'email', 'lastActiveAt', 'updatedAt'];
    const sortField = allowedSortFields.includes(sortBy as string) ? sortBy : 'createdAt';
    const sortDirection = sortOrder === 'asc' ? 'asc' : 'desc';

    const where: Record<string, unknown> = {};

    const searchTerm = typeof search === 'string' ? search.trim() : '';
    if (searchTerm) {
      where.OR = [
        { username: { contains: searchTerm } },
        { email: { contains: searchTerm } },
        { displayName: { contains: searchTerm } },
        { slug: { contains: searchTerm } },
      ];
    }

    if (role && typeof role === 'string') {
      where.role = role;
    }

    if (status && typeof status === 'string') {
      where.status = status;
    }

    if (subscriptionStatus && typeof subscriptionStatus === 'string') {
      where.subscriptionStatus = subscriptionStatus;
    }

    // Получение пользователей
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortField as string]: sortDirection },
        select: {
          id: true,
          username: true,
          slug: true,
          displayName: true,
          email: true,
          avatar: true,
          role: true,
          status: true,
          subscriptionStatus: true,
          createdAt: true,
          updatedAt: true,
          lastActiveAt: true,
          emailVerified: true,
          _count: {
            select: {
              calculations: true,
              favorites: true
            }
          }
        }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Получить детальную информацию о пользователе
 * GET /api/admin/users/:id
 */
export async function getUserById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        calculations: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        favorites: {
          orderBy: { createdAt: 'desc' }
        },
        sessions: {
          where: { expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        amount: true,
        currency: true,
        status: true,
        subscriptionType: true,
        description: true,
        isTestMode: true,
        createdAt: true
      }
    });

    res.json({
      success: true,
      data: { user: { ...user, transactions } }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Изменить роль пользователя
 * PATCH /api/admin/users/:id/role
 */
export async function updateUserRole(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const adminId = req.adminId!;

    if (!role || !['USER', 'ADMIN'].includes(role)) {
      throw new BadRequestError('Недопустимая роль');
    }

    // Проверяем существование пользователя
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    // Обновляем роль
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role }
    });

    // Логируем действие
    await logAdminAction({
      adminId,
      action: 'UPDATE_USER_ROLE',
      targetId: id,
      details: { oldRole: user.role, newRole: role }
    });

    res.json({
      success: true,
      data: { user: updatedUser },
      message: 'Роль пользователя успешно обновлена'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Изменить статус пользователя
 * PATCH /api/admin/users/:id/status
 */
export async function updateUserStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const adminId = req.adminId!;

    if (!status || !['ACTIVE', 'BANNED', 'SUSPENDED'].includes(status)) {
      throw new BadRequestError('Недопустимый статус');
    }

    // Проверяем существование пользователя
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    // Обновляем статус
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { status }
    });

    // Логируем действие
    await logAdminAction({
      adminId,
      action: 'UPDATE_USER_STATUS',
      targetId: id,
      details: { oldStatus: user.status, newStatus: status }
    });

    res.json({
      success: true,
      data: { user: updatedUser },
      message: 'Статус пользователя успешно обновлен'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Изменить подписку пользователя
 * PATCH /api/admin/users/:id/subscription
 */
export async function updateUserSubscription(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { subscriptionStatus } = req.body;
    const adminId = req.adminId!;

    if (!subscriptionStatus || !['FREE', 'PREMIUM', 'PRO'].includes(subscriptionStatus)) {
      throw new BadRequestError('Недопустимый статус подписки');
    }

    // Проверяем существование пользователя
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    // Обновляем подписку
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { subscriptionStatus }
    });

    // Логируем действие
    await logAdminAction({
      adminId,
      action: 'UPDATE_USER_SUBSCRIPTION',
      targetId: id,
      details: { oldSubscription: user.subscriptionStatus, newSubscription: subscriptionStatus }
    });

    res.json({
      success: true,
      data: { user: updatedUser },
      message: 'Подписка пользователя успешно обновлена'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Удалить пользователя
 * DELETE /api/admin/users/:id
 */
export async function deleteUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const adminId = req.adminId!;

    // Проверяем существование пользователя
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, role: true }
    });

    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    // Запрещаем удаление админов
    if (user.role === 'ADMIN') {
      throw new BadRequestError('Невозможно удалить администратора');
    }

    // Удаляем пользователя (каскадное удаление настроено в Prisma)
    await prisma.user.delete({ where: { id } });

    // Логируем действие
    await logAdminAction({
      adminId,
      action: 'DELETE_USER',
      targetId: id,
      details: { username: user.username }
    });

    res.json({
      success: true,
      message: 'Пользователь успешно удален'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Получить историю активности пользователя
 * GET /api/admin/users/:id/activity
 */
export async function getUserActivity(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { limit = '50' } = req.query;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    const [calculations, favorites, sessions] = await Promise.all([
      prisma.calculation.findMany({
        where: { userId: id },
        orderBy: { createdAt: 'desc' },
        take: parseInt(limit as string)
      }),
      prisma.favorite.findMany({
        where: { userId: id },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.session.findMany({
        where: { userId: id },
        orderBy: { createdAt: 'desc' },
        take: 10
      })
    ]);

    res.json({
      success: true,
      data: {
        calculations,
        favorites,
        sessions
      }
    });
  } catch (error) {
    next(error);
  }
}
