"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createValidationError = createValidationError;
exports.createFieldValidationError = createFieldValidationError;
exports.createDomainValidationError = createDomainValidationError;
exports.createMetricsValidationError = createMetricsValidationError;
exports.createAuthValidationError = createAuthValidationError;
exports.isValidationError = isValidationError;
exports.getValidationErrorCode = getValidationErrorCode;
exports.getValidationErrorDetails = getValidationErrorDetails;
const errors_1 = require("../../types/validation/errors");
const errorMessages_1 = require("../../constants/validation/errorMessages");
function createValidationError(code, details, params) {
    const message = (0, errorMessages_1.formatErrorMessage)(code, 'default', params);
    return new errors_1.ValidationError(message, { code, details });
}
function createFieldValidationError(field, code, params) {
    const message = (0, errorMessages_1.formatErrorMessage)(code, 'field', { field, ...params });
    const details = [{
            path: [field],
            message,
            type: code.toLowerCase()
        }];
    return new errors_1.ValidationError(message, { code, details });
}
function createDomainValidationError(type, params) {
    const message = (0, errorMessages_1.formatErrorMessage)('INVALID_DOMAIN', type, params);
    return new errors_1.ValidationError(message, { code: 'INVALID_DOMAIN' });
}
function createMetricsValidationError(metric, min, max) {
    const message = (0, errorMessages_1.formatErrorMessage)('INVALID_METRICS', 'range', { metric, min, max });
    return new errors_1.ValidationError(message, { code: 'INVALID_METRICS' });
}
function createAuthValidationError(code, type) {
    const message = (0, errorMessages_1.formatErrorMessage)(code, type || 'default');
    return new errors_1.ValidationError(message, { code });
}
function isValidationError(error) {
    return error instanceof errors_1.ValidationError;
}
function getValidationErrorCode(error) {
    return isValidationError(error) ? error.code : 'UNKNOWN_ERROR';
}
function getValidationErrorDetails(error) {
    return isValidationError(error) ? error.details : [];
}
