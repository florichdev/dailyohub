import { Request, Response, NextFunction } from 'express';
import { verifyToken, JWTPayload } from '../utils/jwt.js';
import { ErrorCode, createError } from '../types/errors.js';
import { prisma } from '../lib/prisma.js';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload & { userId: string; id: string };
    }
  }
}

/**
 * Authenticate JWT token from cookie or Authorization header
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Get token from cookie or Authorization header
    let token = req.cookies.accessToken;
    
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      throw createError(
        ErrorCode.UNAUTHORIZED,
        'Authentication required',
        401
      );
    }

    // Verify token
    const payload = verifyToken(token);

    // Check if session exists and is valid
    const session = await prisma.session.findUnique({
      where: { token },
    });

    if (!session) {
      throw createError(
        ErrorCode.INVALID_TOKEN,
        'Invalid or expired session',
        401
      );
    }

    // Check if session is expired
    if (session.expiresAt < new Date()) {
      // Delete expired session
      await prisma.session.delete({
        where: { id: session.id },
      });

      throw createError(
        ErrorCode.TOKEN_EXPIRED,
        'Session expired',
        401
      );
    }

    // Attach user to request with both userId and id for compatibility
    req.user = { 
      ...payload, 
      userId: payload.userId, 
      id: payload.userId 
    };

    next();
  } catch (error) {
    if (error instanceof Error && error.message === 'TOKEN_EXPIRED') {
      next(createError(ErrorCode.TOKEN_EXPIRED, 'Token expired', 401));
    } else if (error instanceof Error && error.message === 'INVALID_TOKEN') {
      next(createError(ErrorCode.INVALID_TOKEN, 'Invalid token', 401));
    } else {
      next(error);
    }
  }
}

/**
 * Optional authentication - doesn't fail if no token
 */
export async function optionalAuthenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Get token from cookie or Authorization header
    let token = req.cookies.accessToken;
    
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (token) {
      try {
        const payload = verifyToken(token);
        req.user = { ...payload, userId: payload.userId, id: payload.userId };
      } catch {
        // Ignore token errors for optional auth
      }
    }

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Require admin role
 */
export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.user) {
    return next(createError(
      ErrorCode.UNAUTHORIZED,
      'Authentication required',
      401
    ));
  }

  if (req.user.role !== 'ADMIN') {
    return next(createError(
      ErrorCode.FORBIDDEN,
      'Admin access required',
      403
    ));
  }

  next();
}

/**
 * Require specific role
 */
export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(createError(
        ErrorCode.UNAUTHORIZED,
        'Authentication required',
        401
      ));
    }

    if (req.user.role !== role) {
      return next(createError(
        ErrorCode.FORBIDDEN,
        `${role} access required`,
        403
      ));
    }

    next();
  };
}
