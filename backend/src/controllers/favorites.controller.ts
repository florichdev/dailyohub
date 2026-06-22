import { Request, Response, NextFunction } from 'express';
import { favoritesService } from '../services/favorites.service.js';
import { successResponse } from '../types/responses.js';

export class FavoritesController {
  /**
   * Get user favorites
   */
  async getFavorites(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const favorites = await favoritesService.getFavorites(userId);
      
      res.json(successResponse(favorites));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get favorites stats
   */
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const stats = await favoritesService.getFavoritesStats(userId);
      
      res.json(successResponse(stats));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add favorite
   */
  async addFavorite(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { toolId, toolName, category } = req.body;

      const favorite = await favoritesService.addFavorite(userId, {
        toolId,
        toolName,
        category,
      });

      res.json(successResponse(favorite, 'Добавлено в избранное'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove favorite by ID
   */
  async removeFavorite(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { favoriteId } = req.params;

      await favoritesService.removeFavorite(userId, favoriteId);

      res.json(successResponse(null, 'Удалено из избранного'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove favorite by toolId
   */
  async removeFavoriteByToolId(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { toolId } = req.params;

      await favoritesService.removeFavoriteByToolId(userId, toolId);

      res.json(successResponse(null, 'Удалено из избранного'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Check if tool is favorite
   */
  async checkFavorite(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { toolId } = req.params;

      const isFavorite = await favoritesService.isFavorite(userId, toolId);

      res.json(successResponse({ isFavorite }));
    } catch (error) {
      next(error);
    }
  }
}

export const favoritesController = new FavoritesController();
