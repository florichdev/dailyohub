import { randomBytes } from 'crypto';

/**
 * Generate a random token
 * @param length - Token length in bytes (default 32)
 * @returns Hex string token
 */
export function generateToken(length: number = 32): string {
  return randomBytes(length).toString('hex');
}

/**
 * Generate email confirmation token
 * @returns Confirmation token
 */
export function generateEmailConfirmToken(): string {
  return generateToken(32);
}

/**
 * Generate password reset token
 * @returns Reset token
 */
export function generatePasswordResetToken(): string {
  return generateToken(32);
}

/**
 * Calculate token expiration date
 * @param hours - Hours until expiration
 * @returns Expiration date
 */
export function getTokenExpiration(hours: number): Date {
  const expiration = new Date();
  expiration.setHours(expiration.getHours() + hours);
  return expiration;
}
