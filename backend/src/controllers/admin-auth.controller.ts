import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { UnauthorizedError, BadRequestError } from '../types/errors.js';

interface AdminLoginRequest {
  username: string;
  password: string;
}

/**
 * Вход админа в систему
 * POST /api/admin/auth/login
 */
export async function adminLogin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { username, password } = req.body as AdminLoginRequest;

    if (!username || !password) {
      throw new BadRequestError('Имя пользователя и пароль обязательны');
    }

    // Получаем данные админа из переменных окружения
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!adminUsername || !adminPasswordHash) {
      throw new Error('Конфигурация админа не настроена');
    }

    // Проверяем имя пользователя
    if (username !== adminUsername) {
      throw new UnauthorizedError('Неверное имя пользователя или пароль');
    }

    // Проверяем пароль
    const isPasswordValid = await bcrypt.compare(password, adminPasswordHash);
    
    if (!isPasswordValid) {
      throw new UnauthorizedError('Неверное имя пользователя или пароль');
    }

    // Находим или создаем пользователя-админа в БД
    let adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!adminUser) {
      // Создаем первого админа
      adminUser = await prisma.user.create({
        data: {
          username: adminUsername,
          slug: adminUsername,
          displayName: 'Администратор',
          email: `${adminUsername}@admin.local`,
          passwordHash: adminPasswordHash,
          role: 'ADMIN',
          status: 'ACTIVE',
          isProfilePublic: false
        }
      });
    }

    // Генерируем JWT токен
    const secret = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET!;
    const expiresIn = process.env.ADMIN_JWT_EXPIRES_IN || '8h';

    const token = jwt.sign(
      {
        userId: adminUser.id,
        role: adminUser.role,
        type: 'admin'
      },
      secret,
      { expiresIn: expiresIn as jwt.SignOptions['expiresIn'] }
    );

    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: adminUser.id,
          username: adminUser.username,
          displayName: adminUser.displayName,
          role: adminUser.role
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Проверка токена админа
 * GET /api/admin/auth/verify
 */
export async function verifyAdminToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminId = req.adminId!;

    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        avatar: true
      }
    });

    if (!admin) {
      throw new UnauthorizedError('Администратор не найден');
    }

    res.json({
      success: true,
      data: { admin }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Выход админа из системы
 * POST /api/admin/auth/logout
 */
export async function adminLogout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // В текущей реализации с JWT просто возвращаем успех
    // Клиент должен удалить токен из localStorage
    res.json({
      success: true,
      message: 'Выход выполнен успешно'
    });
  } catch (error) {
    next(error);
  }
}
