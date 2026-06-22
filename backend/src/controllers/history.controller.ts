import { Request, Response, NextFunction } from 'express';
import { historyService } from '../services/history.service.js';
import { successResponse } from '../types/responses.js';

export class HistoryController {
  /**
   * Get user history
   */
  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;

      const history = await historyService.getHistory(userId, limit);

      res.json(successResponse(history));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get history stats
   */
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const stats = await historyService.getHistoryStats(userId);
      res.json(successResponse(stats));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add calculation
   */
  async addCalculation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const { toolType, toolName, inputs, results } = req.body;

      const calculation = await historyService.addCalculation(userId, {
        toolType,
        toolName,
        inputs,
        results,
      });

      res.json(successResponse(calculation, 'Расчет сохранен'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete calculation
   */
  async deleteCalculation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const { calculationId } = req.params;

      await historyService.deleteCalculation(userId, calculationId);

      res.json(successResponse(null, 'Расчет удален'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Clear history
   */
  async clearHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;

      await historyService.clearHistory(userId);

      res.json(successResponse(null, 'История очищена'));
    } catch (error) {
      next(error);
    }
  }
}

export const historyController = new HistoryController();
