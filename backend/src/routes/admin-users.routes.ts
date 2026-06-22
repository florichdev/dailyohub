import { Router } from 'express';
import {
  getUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  updateUserSubscription,
  deleteUser,
  getUserActivity
} from '../controllers/admin-users.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';

const router = Router();

// Все роуты требуют авторизации админа
router.use(requireAdmin);

router.get('/', getUsers);
router.get('/:id/activity', getUserActivity);
router.get('/:id', getUserById);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', updateUserStatus);
router.patch('/:id/subscription', updateUserSubscription);
router.delete('/:id', deleteUser);

export default router;
