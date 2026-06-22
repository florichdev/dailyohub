import { Router } from 'express';
import { historyController } from '../controllers/history.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get history stats
router.get('/stats', historyController.getStats.bind(historyController));

// Get history
router.get('/', historyController.getHistory.bind(historyController));

// Add calculation
router.post('/', historyController.addCalculation.bind(historyController));

// Delete calculation
router.delete('/:calculationId', historyController.deleteCalculation.bind(historyController));

// Clear history
router.delete('/', historyController.clearHistory.bind(historyController));

export default router;
