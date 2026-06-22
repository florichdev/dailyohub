import { Router } from 'express';
import { adminCategoriesController } from '../controllers/admin-categories.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';

const router = Router();

// Все роуты требуют админ авторизации
router.use(requireAdmin);

router.get('/', adminCategoriesController.getAll);
router.get('/:id', adminCategoriesController.getOne);
router.post('/', adminCategoriesController.create);
router.put('/:id', adminCategoriesController.update);
router.delete('/:id', adminCategoriesController.delete);

export default router;
