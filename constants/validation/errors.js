"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VALIDATION_ERROR_MESSAGES = exports.VALIDATION_ERROR_CODES = void 0;
exports.VALIDATION_ERROR_CODES = {
    // General validation errors
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    INVALID_INPUT: 'INVALID_INPUT',
    REQUIRED_FIELD: 'REQUIRED_FIELD',
    INVALID_FORMAT: 'INVALID_FORMAT',
    // HTTP status code based errors
    BAD_REQUEST: 'BAD_REQUEST',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    UNPROCESSABLE_ENTITY: 'UNPROCESSABLE_ENTITY',
    // Domain specific errors
    INVALID_DOMAIN: 'INVALID_DOMAIN',
    INVALID_METRICS: 'INVALID_METRICS',
    INVALID_RELATIONSHIP: 'INVALID_RELATIONSHIP',
    CIRCULAR_DEPENDENCY: 'CIRCULAR_DEPENDENCY',
    // Auth specific errors
    INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
    INVALID_TOKEN: 'INVALID_TOKEN',
    TOKEN_EXPIRED: 'TOKEN_EXPIRED',
    INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS'
};
exports.VALIDATION_ERROR_MESSAGES = {
    // General messages
    [exports.VALIDATION_ERROR_CODES.VALIDATION_ERROR]: 'Validation failed',
    [exports.VALIDATION_ERROR_CODES.INVALID_INPUT]: 'Invalid input provided',
    [exports.VALIDATION_ERROR_CODES.REQUIRED_FIELD]: 'Required field missing',
    [exports.VALIDATION_ERROR_CODES.INVALID_FORMAT]: 'Invalid format',
    // HTTP status messages
    [exports.VALIDATION_ERROR_CODES.BAD_REQUEST]: 'Bad request',
    [exports.VALIDATION_ERROR_CODES.UNAUTHORIZED]: 'Unauthorized',
    [exports.VALIDATION_ERROR_CODES.FORBIDDEN]: 'Forbidden',
    [exports.VALIDATION_ERROR_CODES.NOT_FOUND]: 'Not found',
    [exports.VALIDATION_ERROR_CODES.CONFLICT]: 'Resource conflict',
    [exports.VALIDATION_ERROR_CODES.UNPROCESSABLE_ENTITY]: 'Unprocessable entity',
    // Domain messages
    [exports.VALIDATION_ERROR_CODES.INVALID_DOMAIN]: 'Invalid domain',
    [exports.VALIDATION_ERROR_CODES.INVALID_METRICS]: 'Invalid metrics',
    [exports.VALIDATION_ERROR_CODES.INVALID_RELATIONSHIP]: 'Invalid relationship',
    [exports.VALIDATION_ERROR_CODES.CIRCULAR_DEPENDENCY]: 'Circular dependency detected',
    // Auth messages
    [exports.VALIDATION_ERROR_CODES.INVALID_CREDENTIALS]: 'Invalid credentials',
    [exports.VALIDATION_ERROR_CODES.INVALID_TOKEN]: 'Invalid token',
    [exports.VALIDATION_ERROR_CODES.TOKEN_EXPIRED]: 'Token expired',
    [exports.VALIDATION_ERROR_CODES.INSUFFICIENT_PERMISSIONS]: 'Insufficient permissions'
};
