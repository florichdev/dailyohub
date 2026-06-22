import { Request, Response, NextFunction } from 'express';
import { getAdminLogs } from '../services/admin-log.service.js';

/**
 * Получить логи действий админа
 * GET /api/admin/logs
 */
export async function getLogs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      page = '1',
      limit = '50',
      adminId,
      action,
      startDate,
      endDate
    } = req.query;

    const result = await getAdminLogs({
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      adminId: adminId as string,
      action: action as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}
