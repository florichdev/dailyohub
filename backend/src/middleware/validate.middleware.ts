import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ErrorCode, createError } from '../types/errors.js';

/**
 * Validate request using express-validator
 */
export function validateRequest(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];
    throw createError(
      ErrorCode.INVALID_INPUT,
      firstError.msg,
      400,
      errors.array()
    );
  }
  
  next();
}
