"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const validationErrorHelper_1 = require("./validationErrorHelper");
describe('ValidationErrorHelper', () => {
    describe('createValidationError', () => {
        it('creates basic validation error', () => {
            const error = (0, validationErrorHelper_1.createValidationError)('Test error');
            expect(error.message).toBe('Test error');
            expect(error.code).toBe('VALIDATION_ERROR');
        });
        it('creates error with custom code', () => {
            const error = (0, validationErrorHelper_1.createValidationError)('Test error', 'CUSTOM_ERROR');
            expect(error.code).toBe('CUSTOM_ERROR');
        });
    });
    describe('createValidationErrorWithDetails', () => {
        it('creates error with details', () => {
            const details = [{
                    path: ['test'],
                    message: 'Test message',
                    type: 'test.error'
                }];
            const error = (0, validationErrorHelper_1.createValidationErrorWithDetails)('Test error', details);
            expect(error.details).toEqual(details);
        });
    });
    describe('createValidationErrorWithRequestId', () => {
        it('creates error with request ID', () => {
            const error = (0, validationErrorHelper_1.createValidationErrorWithRequestId)('Test error', 'req-123');
            expect(error.requestId).toBe('req-123');
        });
    });
    describe('validation helpers', () => {
        const testError = (0, validationErrorHelper_1.createValidationError)('Test error', 'TEST_ERROR');
        const testDetails = [{
                path: ['test'],
                message: 'Test message',
                type: 'test.error'
            }];
        it('validates error response', () => {
            (0, validationErrorHelper_1.validateErrorResponse)(testError, {
                message: 'Test error',
                code: 'TEST_ERROR'
            });
        });
        it('validates error details', () => {
            const error = (0, validationErrorHelper_1.createValidationErrorWithDetails)('Test error', testDetails);
            (0, validationErrorHelper_1.validateErrorDetails)(error, testDetails);
        });
        it('validates error code', () => {
            (0, validationErrorHelper_1.validateErrorCode)(testError, 'TEST_ERROR');
        });
        it('validates error message', () => {
            (0, validationErrorHelper_1.validateErrorMessage)(testError, 'Test error');
        });
    });
});
