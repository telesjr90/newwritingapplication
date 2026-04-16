import { ERROR_CODES } from './errorCodes';

export const ERROR_MESSAGES = {
  // General validation messages
  [ERROR_CODES.VALIDATION_ERROR]: {
    default: 'Validation failed',
    field: '{field} validation failed'
  },
  [ERROR_CODES.INVALID_INPUT]: {
    default: 'Invalid input provided',
    field: 'Invalid {field} provided'
  },
  [ERROR_CODES.REQUIRED_FIELD]: {
    default: 'Required field missing',
    field: '{field} is required'
  },
  [ERROR_CODES.INVALID_FORMAT]: {
    default: 'Invalid format',
    field: 'Invalid {field} format'
  },

  // HTTP status messages
  [ERROR_CODES.BAD_REQUEST]: {
    default: 'Bad request',
    details: 'Invalid request: {details}'
  },
  [ERROR_CODES.UNAUTHORIZED]: {
    default: 'Unauthorized',
    token: 'Invalid or expired token',
    credentials: 'Invalid credentials'
  },
  [ERROR_CODES.FORBIDDEN]: {
    default: 'Forbidden',
    permission: 'Insufficient permissions for {resource}'
  },
  [ERROR_CODES.NOT_FOUND]: {
    default: 'Not found',
    resource: '{resource} not found'
  },
  [ERROR_CODES.CONFLICT]: {
    default: 'Resource conflict',
    duplicate: '{resource} already exists'
  },

  // Domain specific messages
  [ERROR_CODES.INVALID_DOMAIN]: {
    default: 'Invalid domain',
    name: 'Invalid domain name',
    type: 'Invalid domain type',
    metrics: 'Invalid domain metrics'
  },
  [ERROR_CODES.INVALID_METRICS]: {
    default: 'Invalid metrics',
    range: '{metric} must be between {min} and {max}',
    required: '{metric} is required'
  },
  [ERROR_CODES.INVALID_RELATIONSHIP]: {
    default: 'Invalid relationship',
    type: 'Invalid relationship type',
    target: 'Invalid target domain',
    circular: 'Circular dependency detected'
  },

  // Auth specific messages
  [ERROR_CODES.INVALID_CREDENTIALS]: {
    default: 'Invalid credentials',
    email: 'Invalid email address',
    password: 'Invalid password'
  },
  [ERROR_CODES.INVALID_TOKEN]: {
    default: 'Invalid token',
    format: 'Invalid token format',
    signature: 'Invalid token signature'
  },
  [ERROR_CODES.TOKEN_EXPIRED]: {
    default: 'Token expired',
    refresh: 'Refresh token expired'
  }
} as const;

export type ErrorMessageKey = keyof typeof ERROR_MESSAGES;
export type ErrorMessageTemplate = typeof ERROR_MESSAGES[ErrorMessageKey];
export type ErrorMessageVariant<T extends ErrorMessageKey> = keyof typeof ERROR_MESSAGES[T];

export function formatErrorMessage<T extends ErrorMessageKey>(
  code: T,
  variant: ErrorMessageVariant<T> = 'default' as ErrorMessageVariant<T>,
  params?: Record<string, string | number>
): string {
  const template = ERROR_MESSAGES[code][variant] as string;
  if (!params) return template;

  return template.replace(/{(\w+)}/g, (_, key) => String(params[key] || ''));
} 