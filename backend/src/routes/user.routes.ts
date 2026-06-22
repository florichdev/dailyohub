import { Router } from 'express';
import { userController, upload } from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validate.middleware.js';

const router = Router();

/**
 * @route   GET /api/user/profile
 * @desc    Get user profile
 * @access  Private
 */
router.get('/profile', authenticate, userController.getProfile.bind(userController));

/**
 * @route   PUT /api/user/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  '/profile',
  authenticate,
  [
    body('displayName')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Display name must be between 1 and 50 characters'),
    body('slug')
      .optional()
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Slug must be between 3 and 30 characters')
      .matches(/^[a-z0-9_]+$/)
      .withMessage('Slug can only contain lowercase letters, numbers, and underscores'),
    body('email')
      .optional()
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Invalid email address'),
  ],
  validateRequest,
  userController.updateProfile.bind(userController)
);

/**
 * @route   POST /api/user/avatar
 * @desc    Upload avatar
 * @access  Private
 */
router.post(
  '/avatar',
  authenticate,
  upload.single('avatar'),
  userController.uploadAvatar.bind(userController)
);

/**
 * @route   DELETE /api/user/avatar
 * @desc    Delete avatar
 * @access  Private
 */
router.delete('/avatar', authenticate, userController.deleteAvatar.bind(userController));

export default router;
