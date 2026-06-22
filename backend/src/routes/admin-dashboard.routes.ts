import { Router } from 'express';
import {
  getDashboardStats,
  getRegistrationStats,
  getRecentActivity
} from '../controllers/admin-dashboard.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';

const router = Router();

// Все роуты требуют авторизации админа
router.use(requireAdmin);

router.get('/stats', getDashboardStats);
router.get('/registrations', getRegistrationStats);
router.get('/activity', getRecentActivity);

export default router;
