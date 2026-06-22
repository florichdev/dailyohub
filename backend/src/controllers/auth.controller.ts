import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service.js';
import { successResponse } from '../types/responses.js';

export class AuthController {
  /**
   * Register new user
   * POST /api/auth/register
   */
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, email, password } = req.body;

      const result = await authService.register({ username, email, password });

      res.status(201).json(successResponse(null, result.message));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify email with code
   * POST /api/auth/verify-email
   */
  async verifyEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, code } = req.body;

      const result = await authService.verifyEmail(email, code);

      res.json(successResponse(null, result.message));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Resend verification code
   * POST /api/auth/resend-verification
   */
  async resendVerification(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;

      const result = await authService.resendVerificationCode(email);

      res.json(successResponse(null, result.message));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login user
   * POST /api/auth/login
   */
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, rememberMe = false } = req.body;

      const result = await authService.login({ email, password, rememberMe });

      // Set HTTP-only cookie
      const maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
      res.cookie('accessToken', result.tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge,
      });

      res.cookie('refreshToken', result.tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.json(successResponse(result, result.message || 'Вход выполнен успешно'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout user
   * POST /api/auth/logout
   */
  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies.accessToken || req.headers.authorization?.replace('Bearer ', '');

      if (token) {
        await authService.logout(token);
      }

      // Clear cookies
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');

      res.json(successResponse(null, 'Выход выполнен успешно'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Request password reset
   * POST /api/auth/forgot-password
   */
  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;

      const result = await authService.forgotPassword(email);

      res.json(successResponse(null, result.message));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify reset code
   * POST /api/auth/verify-reset-code
   */
  async verifyResetCode(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, code } = req.body;

      const result = await authService.verifyResetCode(email, code);

      res.json(successResponse(result));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reset password with code
   * POST /api/auth/reset-password
   */
  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, code, newPassword } = req.body;

      const result = await authService.resetPassword(email, code, newPassword);

      res.json(successResponse(null, result.message));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change password (authenticated)
   * POST /api/auth/change-password
   */
  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      const { currentPassword, newPassword } = req.body;

      const result = await authService.changePassword(userId, currentPassword, newPassword);

      res.json(successResponse(null, result.message));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh access token
   * POST /api/auth/refresh
   */
  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.body.refreshToken || req.cookies.refreshToken;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: { message: 'Refresh token required' },
        });
      }

      const result = await authService.refreshAccessToken(refreshToken);

      res.cookie('accessToken', result.tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.cookie('refreshToken', result.tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json(successResponse(result.tokens, 'Токен обновлён'));
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
