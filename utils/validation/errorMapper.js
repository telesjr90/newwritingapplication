"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapJoiError = mapJoiError;
exports.mapHttpError = mapHttpError;
const errors_1 = require("../../types/validation/errors");
const errorMessages_1 = require("../../constants/validation/errorMessages");
function mapJoiError(error) {
    const details = mapJoiDetails(error.details);
    const code = inferErrorCode(details);
    const message = (0, errorMessages_1.formatErrorMessage)(code);
    return new errors_1.ValidationError(message, { code, details });
}
function mapJoiDetails(joiDetails) {
    return joiDetails.map(detail => ({
        path: detail.path.map(String),
        message: detail.message,
        type: detail.type
    }));
}
function inferErrorCode(details) {
    if (!details.length) {
        return 'VALIDATION_ERROR';
    }
    const type = details[0].type;
    switch (true) {
        case type.includes('required'):
            return 'REQUIRED_FIELD';
        case type.includes('format'):
            return 'INVALID_FORMAT';
        case type.includes('pattern'):
        case type.includes('email'):
        case type.includes('string'):
        case type.includes('number'):
            return 'INVALID_INPUT';
        case type.includes('domain'):
            return 'INVALID_DOMAIN';
        case type.includes('metrics'):
            return 'INVALID_METRICS';
        case type.includes('relationship'):
            return 'INVALID_RELATIONSHIP';
        case type.includes('credentials'):
            return 'INVALID_CREDENTIALS';
        case type.includes('token'):
            return 'INVALID_TOKEN';
        default:
            return 'VALIDATION_ERROR';
    }
}
function mapHttpError(statusCode, message) {
    switch (statusCode) {
        case 400:
            return new errors_1.ValidationError(message || 'Bad Request', { code: 'BAD_REQUEST' });
        case 401:
            return new errors_1.ValidationError(message || 'Unauthorized', { code: 'UNAUTHORIZED' });
        case 403:
            return new errors_1.ValidationError(message || 'Forbidden', { code: 'FORBIDDEN' });
        case 404:
            return new errors_1.ValidationError(message || 'Not Found', { code: 'NOT_FOUND' });
        case 409:
            return new errors_1.ValidationError(message || 'Conflict', { code: 'CONFLICT' });
        case 422:
            return new errors_1.ValidationError(message || 'Unprocessable Entity', { code: 'UNPROCESSABLE_ENTITY' });
        default:
            return new errors_1.ValidationError(message || 'Internal Server Error', { code: 'INTERNAL_SERVER_ERROR' });
    }
}
