import { Request, Response, NextFunction } from 'express';
import { ApiError, ErrorCode } from '../types/errors.js';
import { errorResponse } from '../types/responses.js';
import { env } from '../config/env.js';

/**
 * Global error handling middleware
 */
export function errorHandler(
  err: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Log error
  console.error('Error:', {
    name: err.name,
    message: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  // Handle ApiError
  if (err instanceof ApiError) {
    return res.status(err.status).json(
      errorResponse(err.code, err.message, err.details)
    );
  }

  // Handle Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    return res.status(400).json(
      errorResponse(ErrorCode.DATABASE_ERROR, 'Database error occurred')
    );
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json(
      errorResponse(ErrorCode.INVALID_INPUT, err.message)
    );
  }

  // Default error
  res.status(500).json(
    errorResponse(
      ErrorCode.INTERNAL_SERVER_ERROR,
      'Internal server error',
      env.NODE_ENV === 'development' ? err.stack : undefined
    )
  );
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json(
    errorResponse(
      'NOT_FOUND',
      `Route ${req.method} ${req.path} not found`
    )
  );
}
