"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ERROR_MESSAGES = void 0;
exports.formatErrorMessage = formatErrorMessage;
const errorCodes_1 = require("./errorCodes");
exports.ERROR_MESSAGES = {
    // General validation messages
    [errorCodes_1.ERROR_CODES.VALIDATION_ERROR]: {
        default: 'Validation failed',
        field: '{field} validation failed'
    },
    [errorCodes_1.ERROR_CODES.INVALID_INPUT]: {
        default: 'Invalid input provided',
        field: 'Invalid {field} provided'
    },
    [errorCodes_1.ERROR_CODES.REQUIRED_FIELD]: {
        default: 'Required field missing',
        field: '{field} is required'
    },
    [errorCodes_1.ERROR_CODES.INVALID_FORMAT]: {
        default: 'Invalid format',
        field: 'Invalid {field} format'
    },
    // HTTP status messages
    [errorCodes_1.ERROR_CODES.BAD_REQUEST]: {
        default: 'Bad request',
        details: 'Invalid request: {details}'
    },
    [errorCodes_1.ERROR_CODES.UNAUTHORIZED]: {
        default: 'Unauthorized',
        token: 'Invalid or expired token',
        credentials: 'Invalid credentials'
    },
    [errorCodes_1.ERROR_CODES.FORBIDDEN]: {
        default: 'Forbidden',
        permission: 'Insufficient permissions for {resource}'
    },
    [errorCodes_1.ERROR_CODES.NOT_FOUND]: {
        default: 'Not found',
        resource: '{resource} not found'
    },
    [errorCodes_1.ERROR_CODES.CONFLICT]: {
        default: 'Resource conflict',
        duplicate: '{resource} already exists'
    },
    // Domain specific messages
    [errorCodes_1.ERROR_CODES.INVALID_DOMAIN]: {
        default: 'Invalid domain',
        name: 'Invalid domain name',
        type: 'Invalid domain type',
        metrics: 'Invalid domain metrics'
    },
    [errorCodes_1.ERROR_CODES.INVALID_METRICS]: {
        default: 'Invalid metrics',
        range: '{metric} must be between {min} and {max}',
        required: '{metric} is required'
    },
    [errorCodes_1.ERROR_CODES.INVALID_RELATIONSHIP]: {
        default: 'Invalid relationship',
        type: 'Invalid relationship type',
        target: 'Invalid target domain',
        circular: 'Circular dependency detected'
    },
    // Auth specific messages
    [errorCodes_1.ERROR_CODES.INVALID_CREDENTIALS]: {
        default: 'Invalid credentials',
        email: 'Invalid email address',
        password: 'Invalid password'
    },
    [errorCodes_1.ERROR_CODES.INVALID_TOKEN]: {
        default: 'Invalid token',
        format: 'Invalid token format',
        signature: 'Invalid token signature'
    },
    [errorCodes_1.ERROR_CODES.TOKEN_EXPIRED]: {
        default: 'Token expired',
        refresh: 'Refresh token expired'
    }
};
function formatErrorMessage(code, variant = 'default', params) {
    const template = exports.ERROR_MESSAGES[code][variant];
    if (!params)
        return template;
    return template.replace(/{(\w+)}/g, (_, key) => String(params[key] || ''));
}
