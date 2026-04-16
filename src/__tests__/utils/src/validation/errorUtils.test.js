"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errorUtils_1 = require("../../../utils/validation/errorUtils");
const errors_1 = require("../../../types/validation/errors");
describe('Error Utils', () => {
    describe('createValidationError', () => {
        it('creates basic validation error', () => {
            const error = (0, errorUtils_1.createValidationError)('VALIDATION_ERROR');
            expect(error.message).toBe('Validation failed');
            expect(error.code).toBe('VALIDATION_ERROR');
            expect(error.details).toEqual([]);
        });
        it('creates error with details', () => {
            const details = [{
                    path: ['test'],
                    message: 'Test error',
                    type: 'test.error'
                }];
            const error = (0, errorUtils_1.createValidationError)('INVALID_INPUT', details);
            expect(error.details).toEqual(details);
        });
        it('formats message with params', () => {
            const error = (0, errorUtils_1.createValidationError)('NOT_FOUND', undefined, { resource: 'User' });
            expect(error.message).toBe('Not found');
        });
    });
    describe('createFieldValidationError', () => {
        it('creates field-specific error', () => {
            const error = (0, errorUtils_1.createFieldValidationError)('email', 'REQUIRED_FIELD');
            expect(error.message).toBe('email is required');
            expect(error.details[0].path).toEqual(['email']);
        });
    });
    describe('createDomainValidationError', () => {
        it('creates domain validation errors', () => {
            const nameError = (0, errorUtils_1.createDomainValidationError)('name');
            expect(nameError.message).toBe('Invalid domain name');
            expect(nameError.code).toBe('INVALID_DOMAIN');
            const typeError = (0, errorUtils_1.createDomainValidationError)('type');
            expect(typeError.message).toBe('Invalid domain type');
        });
    });
    describe('createMetricsValidationError', () => {
        it('creates metrics validation error', () => {
            const error = (0, errorUtils_1.createMetricsValidationError)('stability', 0, 1);
            expect(error.message).toBe('stability must be between 0 and 1');
            expect(error.code).toBe('INVALID_METRICS');
        });
    });
    describe('createAuthValidationError', () => {
        it('creates auth validation errors', () => {
            const credentialsError = (0, errorUtils_1.createAuthValidationError)('INVALID_CREDENTIALS', 'email');
            expect(credentialsError.message).toBe('Invalid email address');
            const tokenError = (0, errorUtils_1.createAuthValidationError)('INVALID_TOKEN', 'format');
            expect(tokenError.message).toBe('Invalid token format');
        });
    });
    describe('error type guards', () => {
        it('identifies validation errors', () => {
            const validationError = new errors_1.ValidationError('Test');
            const regularError = new Error('Test');
            expect((0, errorUtils_1.isValidationError)(validationError)).toBe(true);
            expect((0, errorUtils_1.isValidationError)(regularError)).toBe(false);
        });
        it('gets error code', () => {
            const validationError = (0, errorUtils_1.createValidationError)('BAD_REQUEST');
            const regularError = new Error('Test');
            expect((0, errorUtils_1.getValidationErrorCode)(validationError)).toBe('BAD_REQUEST');
            expect((0, errorUtils_1.getValidationErrorCode)(regularError)).toBe('UNKNOWN_ERROR');
        });
        it('gets error details', () => {
            const details = [{
                    path: ['test'],
                    message: 'Test error',
                    type: 'test.error'
                }];
            const validationError = (0, errorUtils_1.createValidationError)('VALIDATION_ERROR', details);
            const regularError = new Error('Test');
            expect((0, errorUtils_1.getValidationErrorDetails)(validationError)).toEqual(details);
            expect((0, errorUtils_1.getValidationErrorDetails)(regularError)).toEqual([]);
        });
    });
});
