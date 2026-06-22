import { Router } from 'express';
import { adminLogin, verifyAdminToken, adminLogout } from '../controllers/admin-auth.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';

const router = Router();

// Публичные роуты
router.post('/login', adminLogin);

// Защищенные роуты (требуют авторизации админа)
router.get('/verify', requireAdmin, verifyAdminToken);
router.post('/logout', requireAdmin, adminLogout);

export default router;
