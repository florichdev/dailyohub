export enum ErrorCode {
  // Authentication Errors (1xxx)
  INVALID_CREDENTIALS = 'AUTH_1001',
  EMAIL_ALREADY_EXISTS = 'AUTH_1002',
  INVALID_TOKEN = 'AUTH_1003',
  TOKEN_EXPIRED = 'AUTH_1004',
  EMAIL_NOT_CONFIRMED = 'AUTH_1005',
  ACCOUNT_BLOCKED = 'AUTH_1006',
  
  // Validation Errors (2xxx)
  INVALID_EMAIL_FORMAT = 'VAL_2001',
  PASSWORD_TOO_SHORT = 'VAL_2002',
  INVALID_FILE_TYPE = 'VAL_2003',
  FILE_TOO_LARGE = 'VAL_2004',
  REQUIRED_FIELD_MISSING = 'VAL_2005',
  INVALID_INPUT = 'VAL_2006',
  VALIDATION_ERROR = 'VAL_2007',
  
  // Authorization Errors (3xxx)
  UNAUTHORIZED = 'AUTH_3001',
  FORBIDDEN = 'AUTH_3002',
  INSUFFICIENT_PERMISSIONS = 'AUTH_3003',
  
  // Resource Errors (4xxx)
  USER_NOT_FOUND = 'RES_4001',
  CALCULATION_NOT_FOUND = 'RES_4002',
  FAVORITE_NOT_FOUND = 'RES_4003',
  NOT_FOUND = 'RES_4004',
  
  // Limit Errors (5xxx)
  HISTORY_LIMIT_REACHED = 'LIM_5001',
  FAVORITES_LIMIT_REACHED = 'LIM_5002',
  
  // Server Errors (9xxx)
  INTERNAL_SERVER_ERROR = 'SRV_9001',
  INTERNAL_ERROR = 'SRV_9001',
  DATABASE_ERROR = 'SRV_9002',
  EMAIL_SEND_FAILED = 'SRV_9003',
}

export class ApiError extends Error {
  constructor(
    public code: ErrorCode,
    public message: string,
    public status: number = 400,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function createError(
  code: ErrorCode,
  message: string,
  status: number = 400,
  details?: any
): ApiError {
  return new ApiError(code, message, status, details);
}

// Convenience error classes
export class BadRequestError extends ApiError {
  constructor(message: string, details?: any) {
    super(ErrorCode.INVALID_INPUT, message, 400, details);
    this.name = 'BadRequestError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = 'Unauthorized', details?: any) {
    super(ErrorCode.UNAUTHORIZED, message, 401, details);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string = 'Forbidden', details?: any) {
    super(ErrorCode.FORBIDDEN, message, 403, details);
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Resource not found', details?: any) {
    super(ErrorCode.USER_NOT_FOUND, message, 404, details);
    this.name = 'NotFoundError';
  }
}
