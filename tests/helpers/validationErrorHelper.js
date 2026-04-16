"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createValidationError = createValidationError;
exports.createValidationErrorWithDetails = createValidationErrorWithDetails;
exports.createValidationErrorWithRequestId = createValidationErrorWithRequestId;
exports.validateErrorResponse = validateErrorResponse;
exports.validateErrorDetails = validateErrorDetails;
exports.validateErrorCode = validateErrorCode;
exports.validateErrorMessage = validateErrorMessage;
const errors_1 = require("../../types/validation/errors");
function createValidationError(message, code) {
    return new errors_1.ValidationError(message, { code });
}
function createValidationErrorWithDetails(message, details) {
    return new errors_1.ValidationError(message, { details });
}
function createValidationErrorWithRequestId(message, requestId) {
    return new errors_1.ValidationError(message, { requestId });
}
function validateErrorResponse(error, expected) {
    const response = error.toResponse();
    if (expected.message) {
        expect(response.error).toBe(expected.message);
    }
    if (expected.code) {
        expect(response.code).toBe(expected.code);
    }
    if (expected.details) {
        expect(response.details).toEqual(expected.details);
    }
    if (expected.requestId) {
        expect(response.requestId).toBe(expected.requestId);
    }
}
function validateErrorDetails(error, expectedDetails) {
    expect(error.details).toEqual(expectedDetails);
}
function validateErrorCode(error, expectedCode) {
    expect(error.code).toBe(expectedCode);
}
function validateErrorMessage(error, expectedMessage) {
    expect(error.message).toBe(expectedMessage);
}
