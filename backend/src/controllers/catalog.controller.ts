import { Request, Response, NextFunction } from 'express';
import { catalogService } from '../services/catalog.service.js';
import { successResponse } from '../types/responses.js';

export async function getCatalog(req: Request, res: Response, next: NextFunction) {
  try {
    const catalog = await catalogService.getCatalog();
    res.json(successResponse(catalog));
  } catch (error) {
    next(error);
  }
}
