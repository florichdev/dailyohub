import { Router } from 'express';
import { adminToolsController } from '../controllers/admin-tools.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';

const router = Router();

// Все роуты требуют админ авторизации
router.use(requireAdmin);

router.get('/', adminToolsController.getAll);
router.get('/:id', adminToolsController.getOne);
router.post('/', adminToolsController.create);
router.put('/:id', adminToolsController.update);
router.delete('/:id', adminToolsController.delete);

export default router;
