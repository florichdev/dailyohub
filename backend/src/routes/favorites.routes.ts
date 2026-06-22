import { Router } from 'express';
import { favoritesController } from '../controllers/favorites.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get favorites
router.get('/', favoritesController.getFavorites.bind(favoritesController));

// Get favorites stats
router.get('/stats', favoritesController.getStats.bind(favoritesController));

// Check if favorite
router.get('/check/:toolId', favoritesController.checkFavorite.bind(favoritesController));

// Add favorite
router.post('/', favoritesController.addFavorite.bind(favoritesController));

// Remove favorite by ID
router.delete('/:favoriteId', favoritesController.removeFavorite.bind(favoritesController));

// Remove favorite by toolId
router.delete('/tool/:toolId', favoritesController.removeFavoriteByToolId.bind(favoritesController));

export default router;
