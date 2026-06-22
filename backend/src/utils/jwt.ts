import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * Generate JWT access token
 * @param payload - User data to encode in token
 * @param expiresIn - Token expiration time (default from env)
 * @returns JWT token string
 */
export function generateAccessToken(
  payload: JWTPayload,
  expiresIn: string | number = env.JWT_EXPIRES_IN
): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: expiresIn as jwt.SignOptions['expiresIn'],
    issuer: 'dailyohub-api',
    audience: 'dailyohub-client',
  });
}

/**
 * Generate JWT refresh token
 * @param payload - User data to encode in token
 * @returns JWT refresh token string
 */
export function generateRefreshToken(payload: JWTPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    issuer: 'dailyohub-api',
    audience: 'dailyohub-client',
  });
}

/**
 * Generate both access and refresh tokens
 * @param payload - User data to encode in tokens
 * @param rememberMe - If true, extends access token expiration
 * @returns Object with both tokens
 */
export function generateTokenPair(
  payload: JWTPayload,
  rememberMe: boolean = false
): TokenPair {
  const expiresIn = rememberMe ? env.JWT_EXPIRES_IN : '24h';
  
  return {
    accessToken: generateAccessToken(payload, expiresIn),
    refreshToken: generateRefreshToken(payload),
  };
}

/**
 * Generate tokens from user ID (simplified version)
 * @param userId - User ID
 * @returns Object with both tokens
 */
export function generateTokens(userId: string): TokenPair {
  // Create a minimal payload - we'll fetch full user data when needed
  const payload: JWTPayload = {
    userId,
    email: '', // Will be populated from database when token is verified
    role: 'USER', // Default role, will be updated from database
  };
  
  return generateTokenPair(payload);
}

/**
 * Verify and decode JWT token
 * @param token - JWT token to verify
 * @returns Decoded payload if valid
 * @throws Error if token is invalid or expired
 */
export function verifyToken(token: string): JWTPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      issuer: 'dailyohub-api',
      audience: 'dailyohub-client',
    }) as JWTPayload;
    
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('TOKEN_EXPIRED');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('INVALID_TOKEN');
    }
    throw error;
  }
}

/**
 * Decode token without verification (for debugging)
 * @param token - JWT token to decode
 * @returns Decoded payload or null
 */
export function decodeToken(token: string): JWTPayload | null {
  try {
    return jwt.decode(token) as JWTPayload;
  } catch {
    return null;
  }
}

/**
 * Check if token is expired
 * @param token - JWT token to check
 * @returns True if token is expired
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded || !decoded.exp) return true;
    
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch {
    return true;
  }
}

/**
 * Get token expiration time
 * @param token - JWT token
 * @returns Expiration date or null
 */
export function getTokenExpiration(token: string): Date | null {
  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded || !decoded.exp) return null;
    
    return new Date(decoded.exp * 1000);
  } catch {
    return null;
  }
}

/**
 * Check if token needs refresh (expires within 1 hour)
 * @param token - JWT token to check
 * @returns True if token should be refreshed
 */
export function shouldRefreshToken(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded || !decoded.exp) return true;
    
    const currentTime = Math.floor(Date.now() / 1000);
    const oneHour = 60 * 60;
    
    return decoded.exp - currentTime < oneHour;
  } catch {
    return true;
  }
}
