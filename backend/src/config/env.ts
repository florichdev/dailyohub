import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  API_URL: string;
  FRONTEND_URL: string;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  MAX_FILE_SIZE: number;
  UPLOAD_DIR: string;
  // Email
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_SECURE: boolean;
  SMTP_USER: string;
  SMTP_PASSWORD: string;
  EMAIL_FROM: string;
  // Admin
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_JWT_SECRET?: string;
  ADMIN_JWT_EXPIRES_IN?: string;
  // Payment (YooKassa)
  YOOKASSA_SHOP_ID?: string;
  YOOKASSA_SECRET_KEY?: string;
}

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
}

function getOptionalEnvVar(key: string, defaultValue?: string): string | undefined {
  return process.env[key] || defaultValue;
}

export const env: EnvConfig = {
  NODE_ENV: getEnvVar('NODE_ENV', 'development'),
  PORT: parseInt(getEnvVar('PORT', '5000'), 10),
  API_URL: getEnvVar('API_URL', 'http://localhost:5000'),
  FRONTEND_URL: getEnvVar('FRONTEND_URL', 'http://localhost:3000'),
  DATABASE_URL: getEnvVar('DATABASE_URL'),
  JWT_SECRET: getEnvVar('JWT_SECRET'),
  JWT_EXPIRES_IN: getEnvVar('JWT_EXPIRES_IN', '7d'),
  JWT_REFRESH_EXPIRES_IN: getEnvVar('JWT_REFRESH_EXPIRES_IN', '30d'),
  MAX_FILE_SIZE: parseInt(getEnvVar('MAX_FILE_SIZE', '5242880'), 10),
  UPLOAD_DIR: getEnvVar('UPLOAD_DIR', './uploads'),
  // Email
  SMTP_HOST: getEnvVar('SMTP_HOST', 'smtp.gmail.com'),
  SMTP_PORT: parseInt(getEnvVar('SMTP_PORT', '587'), 10),
  SMTP_SECURE: getEnvVar('SMTP_SECURE', 'false') === 'true',
  SMTP_USER: getOptionalEnvVar('SMTP_USER', '') || '',
  SMTP_PASSWORD: getOptionalEnvVar('SMTP_PASSWORD', '') || '',
  EMAIL_FROM: getEnvVar('EMAIL_FROM', 'DailyoHub <noreply@example.com>'),
  // Admin
  ADMIN_USERNAME: getOptionalEnvVar('ADMIN_USERNAME'),
  ADMIN_PASSWORD_HASH: getOptionalEnvVar('ADMIN_PASSWORD_HASH'),
  ADMIN_JWT_SECRET: getOptionalEnvVar('ADMIN_JWT_SECRET'),
  ADMIN_JWT_EXPIRES_IN: getOptionalEnvVar('ADMIN_JWT_EXPIRES_IN', '8h'),
  // Payment (YooKassa)
  YOOKASSA_SHOP_ID: getOptionalEnvVar('YOOKASSA_SHOP_ID'),
  YOOKASSA_SECRET_KEY: getOptionalEnvVar('YOOKASSA_SECRET_KEY'),
};
