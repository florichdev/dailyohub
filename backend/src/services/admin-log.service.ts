import { prisma } from '../lib/prisma.js';

export interface AdminLogData {
  adminId: string;
  action: string;
  targetId?: string;
  details?: Record<string, any>;
}

/**
 * Записывает действие админа в лог
 */
export async function logAdminAction(data: AdminLogData): Promise<void> {
  try {
    await prisma.adminLog.create({
      data: {
        adminId: data.adminId,
        action: data.action,
        targetId: data.targetId,
        details: data.details ? JSON.stringify(data.details) : null
      }
    });
  } catch (error) {
    console.error('Ошибка записи лога админа:', error);
    // Не бросаем ошибку, чтобы не прерывать основное действие
  }
}

/**
 * Получает логи действий админа с пагинацией
 */
export async function getAdminLogs(params: {
  page?: number;
  limit?: number;
  adminId?: string;
  action?: string;
  startDate?: Date;
  endDate?: Date;
}) {
  const page = params.page || 1;
  const limit = params.limit || 50;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (params.adminId) {
    where.adminId = params.adminId;
  }

  if (params.action) {
    where.action = { contains: params.action };
  }

  if (params.startDate || params.endDate) {
    where.createdAt = {};
    if (params.startDate) {
      where.createdAt.gte = params.startDate;
    }
    if (params.endDate) {
      where.createdAt.lte = params.endDate;
    }
  }

  const [logs, total] = await Promise.all([
    prisma.adminLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.adminLog.count({ where })
  ]);

  // Получаем информацию об админах
  const adminIds = [...new Set(logs.map(log => log.adminId))];
  const admins = await prisma.user.findMany({
    where: { id: { in: adminIds } },
    select: { id: true, username: true, displayName: true }
  });

  const adminMap = new Map(admins.map(admin => [admin.id, admin]));

  // Обогащаем логи информацией об админах
  const enrichedLogs = logs.map(log => ({
    ...log,
    admin: adminMap.get(log.adminId),
    details: log.details ? JSON.parse(log.details) : null
  }));

  return {
    logs: enrichedLogs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}
