import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post(
  '/register',
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Имя пользователя должно быть от 3 до 30 символов')
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage('Имя пользователя может содержать только буквы, цифры, подчеркивания и дефисы'),
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Неверный email адрес'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Пароль должен быть не менее 8 символов'),
  ],
  validateRequest,
  authController.register.bind(authController)
);

/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify email with code
 * @access  Public
 */
router.post(
  '/verify-email',
  [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Неверный email адрес'),
    body('code')
      .trim()
      .isLength({ min: 6, max: 6 })
      .withMessage('Код должен содержать 6 цифр'),
  ],
  validateRequest,
  authController.verifyEmail.bind(authController)
);

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Resend verification code
 * @access  Public
 */
router.post(
  '/resend-verification',
  [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Неверный email адрес'),
  ],
  validateRequest,
  authController.resendVerification.bind(authController)
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Неверный email адрес'),
    body('password')
      .notEmpty()
      .withMessage('Пароль обязателен'),
    body('rememberMe')
      .optional()
      .isBoolean()
      .withMessage('Remember me должен быть boolean'),
  ],
  validateRequest,
  authController.login.bind(authController)
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', authController.logout.bind(authController));

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
router.post(
  '/forgot-password',
  [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Неверный email адрес'),
  ],
  validateRequest,
  authController.forgotPassword.bind(authController)
);

/**
 * @route   POST /api/auth/verify-reset-code
 * @desc    Verify password reset code
 * @access  Public
 */
router.post(
  '/verify-reset-code',
  [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Неверный email адрес'),
    body('code')
      .trim()
      .isLength({ min: 6, max: 6 })
      .withMessage('Код должен содержать 6 цифр'),
  ],
  validateRequest,
  authController.verifyResetCode.bind(authController)
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with code
 * @access  Public
 */
router.post(
  '/reset-password',
  [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Неверный email адрес'),
    body('code')
      .trim()
      .isLength({ min: 6, max: 6 })
      .withMessage('Код должен содержать 6 цифр'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('Пароль должен быть не менее 8 символов'),
  ],
  validateRequest,
  authController.resetPassword.bind(authController)
);

router.post(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Текущий пароль обязателен'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('Пароль должен быть не менее 8 символов'),
  ],
  validateRequest,
  authController.changePassword.bind(authController)
);

router.post(
  '/refresh',
  [
    body('refreshToken').optional().isString(),
  ],
  validateRequest,
  authController.refresh.bind(authController)
);

export default router;
