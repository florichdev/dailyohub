import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { UnauthorizedError, ForbiddenError } from '../types/errors.js';

interface AdminTokenPayload {
  userId: string;
  role: string;
  type: 'admin';
}

declare global {
  namespace Express {
    interface Request {
      adminId?: string;
    }
  }
}

/**
 * Middleware для проверки JWT токена админа
 */
export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Токен не предоставлен');
    }

    const token = authHeader.substring(7);
    const secret = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET!;

    // Верифицируем токен
    const decoded = jwt.verify(token, secret) as AdminTokenPayload;

    // Проверяем тип токена
    if (decoded.type !== 'admin') {
      throw new ForbiddenError('Недействительный тип токена');
    }

    // Проверяем существование пользователя и его роль
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, status: true }
    });

    if (!user) {
      throw new UnauthorizedError('Пользователь не найден');
    }

    if (user.role !== 'ADMIN') {
      throw new ForbiddenError('Доступ запрещен: требуется роль администратора');
    }

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenError('Аккаунт администратора неактивен');
    }

    // Сохраняем ID админа в запросе
    req.adminId = user.id;
    
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new UnauthorizedError('Недействительный токен'));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new UnauthorizedError('Токен истек'));
    } else {
      next(error);
    }
  }
}
