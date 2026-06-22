import { Router } from 'express';
import { getLogs } from '../controllers/admin-logs.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';

const router = Router();

// Все роуты требуют авторизации админа
router.use(requireAdmin);

router.get('/', getLogs);

export default router;
