import { prisma } from '../lib/prisma.js';
import { hashPassword, verifyPassword, validatePasswordStrength } from '../utils/password.js';
import { generateTokenPair, JWTPayload, verifyToken } from '../utils/jwt.js';
import { sendEmailVerification, sendPasswordResetEmail, sendPasswordChangedEmail } from './email.service.js';
import { ApiError, ErrorCode, createError } from '../types/errors.js';
import { generateUniqueSlug } from '../utils/slug.js';

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthResult {
  user: {
    id: string;
    username: string;
    slug: string;
    displayName?: string | null;
    email: string;
    emailVerified: boolean;
    role: string;
    status: string;
    avatar?: string | null;
    subscriptionStatus: string;
    isProfilePublic?: boolean;
    createdAt: string;
    updatedAt: string;
    lastActiveAt?: string | null;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
  message?: string;
}

/**
 * Generate 6-digit verification code
 */
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<{ message: string }> {
    const { username, email, password } = data;

    // Validate password strength
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.valid) {
      throw createError(
        ErrorCode.PASSWORD_TOO_SHORT,
        passwordValidation.error || 'Пароль слишком слабый',
        400
      );
    }

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      throw createError(
        ErrorCode.EMAIL_ALREADY_EXISTS,
        'Email уже используется',
        409
      );
    }

    // Check if username already exists
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUsername) {
      throw createError(
        ErrorCode.EMAIL_ALREADY_EXISTS,
        'Имя пользователя уже занято',
        409
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Generate verification code
    const verificationCode = generateVerificationCode();
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Generate unique slug
    const slug = await generateUniqueSlug(username);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        slug,
        displayName: username,
        email,
        passwordHash,
        emailVerificationCode: verificationCode,
        emailVerificationExpires: verificationExpires,
        role: 'USER',
        subscriptionStatus: 'FREE',
        emailVerified: false,
      },
    });

    // Send verification email
    try {
      await sendEmailVerification(email, username, verificationCode);
    } catch (error) {
      console.error('Failed to send verification email:', error);
      // Don't fail registration if email fails
    }

    return {
      message: 'Регистрация успешна. Проверьте email для подтверждения аккаунта.',
    };
  }

  /**
   * Verify email with code
   */
  async verifyEmail(email: string, code: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw createError(
        ErrorCode.INVALID_CREDENTIALS,
        'Пользователь не найден',
        404
      );
    }

    if (user.emailVerified) {
      throw createError(
        ErrorCode.VALIDATION_ERROR,
        'Email уже подтвержден',
        400
      );
    }

    if (!user.emailVerificationCode || user.emailVerificationCode !== code) {
      throw createError(
        ErrorCode.INVALID_TOKEN,
        'Неверный код подтверждения',
        400
      );
    }

    if (user.emailVerificationExpires && user.emailVerificationExpires < new Date()) {
      throw createError(
        ErrorCode.TOKEN_EXPIRED,
        'Код подтверждения истек',
        400
      );
    }

    // Update user
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerificationCode: null,
        emailVerificationExpires: null,
      },
    });

    return {
      message: 'Email успешно подтвержден',
    };
  }

  /**
   * Resend verification code
   */
  async resendVerificationCode(email: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw createError(
        ErrorCode.INVALID_CREDENTIALS,
        'Пользователь не найден',
        404
      );
    }

    if (user.emailVerified) {
      throw createError(
        ErrorCode.VALIDATION_ERROR,
        'Email уже подтвержден',
        400
      );
    }

    // Generate new code
    const verificationCode = generateVerificationCode();
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerificationCode: verificationCode,
        emailVerificationExpires: verificationExpires,
      },
    });

    // Send verification email
    try {
      await sendEmailVerification(email, user.username, verificationCode);
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw createError(
        ErrorCode.EMAIL_SEND_FAILED,
        'Не удалось отправить email',
        500
      );
    }

    return {
      message: 'Код подтверждения отправлен на email',
    };
  }

  /**
   * Login user
   */
  async login(data: LoginData): Promise<AuthResult> {
    const { email, password, rememberMe } = data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw createError(
        ErrorCode.INVALID_CREDENTIALS,
        'Неверный email или пароль',
        401
      );
    }

    // Check if account is blocked
    if (user.status === 'BANNED' || user.status === 'SUSPENDED') {
      throw createError(
        ErrorCode.ACCOUNT_BLOCKED,
        'Ваш аккаунт заблокирован. Обратитесь в поддержку.',
        403
      );
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw createError(
        ErrorCode.INVALID_CREDENTIALS,
        'Неверный email или пароль',
        401
      );
    }

    // Generate JWT tokens
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as 'USER' | 'ADMIN',
    };

    const tokens = generateTokenPair(payload, rememberMe);

    // Create session
    const expiresAt = rememberMe
      ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      : new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await prisma.session.create({
      data: {
        userId: user.id,
        token: tokens.accessToken,
        expiresAt,
      },
    });

    // Update last active
    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });

    const message = !user.emailVerified 
      ? 'Вход выполнен. Пожалуйста, подтвердите email для полного доступа.'
      : undefined;

    return {
      user: {
        id: user.id,
        username: user.username,
        slug: user.slug,
        displayName: user.displayName,
        email: user.email,
        emailVerified: user.emailVerified,
        role: user.role,
        status: user.status,
        avatar: user.avatar,
        subscriptionStatus: user.subscriptionStatus,
        isProfilePublic: user.isProfilePublic,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
        lastActiveAt: user.lastActiveAt?.toISOString() || null,
      },
      tokens,
      message,
    };
  }

  /**
   * Logout user
   */
  async logout(token: string): Promise<void> {
    // Delete session
    await prisma.session.deleteMany({
      where: { token },
    });
  }

  /**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if email exists
      return {
        message: 'Если email существует, код для сброса пароля был отправлен',
      };
    }

    // Generate reset code
    const resetCode = generateVerificationCode();
    const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Update user
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetCode: resetCode,
        passwordResetExpires: resetExpires,
      },
    });

    // Send reset email
    try {
      await sendPasswordResetEmail(email, user.username, resetCode);
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      // Don't fail if email fails
    }

    return {
      message: 'Если email существует, код для сброса пароля был отправлен',
    };
  }

  /**
   * Verify reset code
   */
  async verifyResetCode(email: string, code: string): Promise<{ valid: boolean; message: string }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordResetCode || user.passwordResetCode !== code) {
      return {
        valid: false,
        message: 'Неверный код',
      };
    }

    if (user.passwordResetExpires && user.passwordResetExpires < new Date()) {
      return {
        valid: false,
        message: 'Код истек',
      };
    }

    return {
      valid: true,
      message: 'Код действителен',
    };
  }

  /**
   * Reset password with code
   */
  async resetPassword(email: string, code: string, newPassword: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw createError(
        ErrorCode.INVALID_CREDENTIALS,
        'Пользователь не найден',
        404
      );
    }

    if (!user.passwordResetCode || user.passwordResetCode !== code) {
      throw createError(
        ErrorCode.INVALID_TOKEN,
        'Неверный код сброса',
        400
      );
    }

    if (user.passwordResetExpires && user.passwordResetExpires < new Date()) {
      throw createError(
        ErrorCode.TOKEN_EXPIRED,
        'Код сброса истек',
        400
      );
    }

    // Validate new password
    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.valid) {
      throw createError(
        ErrorCode.PASSWORD_TOO_SHORT,
        passwordValidation.error || 'Пароль слишком слабый',
        400
      );
    }

    // Hash new password
    const passwordHash = await hashPassword(newPassword);

    // Update user
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetCode: null,
        passwordResetExpires: null,
      },
    });

    // Invalidate all sessions
    await prisma.session.deleteMany({
      where: { userId: user.id },
    });

    // Send confirmation email
    try {
      await sendPasswordChangedEmail(user.email, user.username);
    } catch (error) {
      console.error('Failed to send password changed email:', error);
    }

    return {
      message: 'Пароль успешно изменен',
    };
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw createError(ErrorCode.USER_NOT_FOUND, 'Пользователь не найден', 404);
    }

    const isPasswordValid = await verifyPassword(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw createError(ErrorCode.INVALID_CREDENTIALS, 'Неверный текущий пароль', 400);
    }

    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.valid) {
      throw createError(
        ErrorCode.PASSWORD_TOO_SHORT,
        passwordValidation.error || 'Пароль слишком слабый',
        400
      );
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    await prisma.session.deleteMany({
      where: { userId: user.id },
    });

    try {
      await sendPasswordChangedEmail(user.email, user.username);
    } catch (error) {
      console.error('Failed to send password changed email:', error);
    }

    return {
      message: 'Пароль успешно изменен',
    };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken: string): Promise<{ tokens: { accessToken: string; refreshToken: string } }> {
    let payload: JWTPayload;

    try {
      payload = verifyToken(refreshToken);
    } catch {
      throw createError(ErrorCode.INVALID_TOKEN, 'Недействительный refresh token', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user || user.status === 'BANNED' || user.status === 'SUSPENDED') {
      throw createError(ErrorCode.INVALID_TOKEN, 'Пользователь не найден или заблокирован', 401);
    }

    const jwtPayload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as 'USER' | 'ADMIN',
    };

    const tokens = generateTokenPair(jwtPayload, true);

    await prisma.session.deleteMany({
      where: { userId: user.id },
    });

    await prisma.session.create({
      data: {
        userId: user.id,
        token: tokens.accessToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { tokens };
  }
}

export const authService = new AuthService();
