"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errorCodes_1 = require("../../../constants/validation/errorCodes");
const errorMessages_1 = require("../../../constants/validation/errorMessages");
describe('Error Messages', () => {
    describe('ERROR_MESSAGES', () => {
        it('has messages for all error codes', () => {
            Object.keys(errorCodes_1.ERROR_CODES).forEach(code => {
                expect(errorMessages_1.ERROR_MESSAGES).toHaveProperty(code);
                expect(errorMessages_1.ERROR_MESSAGES[code]).toHaveProperty('default');
            });
        });
        it('provides message variants', () => {
            expect(errorMessages_1.ERROR_MESSAGES.VALIDATION_ERROR).toHaveProperty('field');
            expect(errorMessages_1.ERROR_MESSAGES.INVALID_DOMAIN).toHaveProperty('name');
            expect(errorMessages_1.ERROR_MESSAGES.INVALID_DOMAIN).toHaveProperty('type');
            expect(errorMessages_1.ERROR_MESSAGES.INVALID_DOMAIN).toHaveProperty('metrics');
        });
    });
    describe('formatErrorMessage', () => {
        it('returns default message without params', () => {
            const message = (0, errorMessages_1.formatErrorMessage)('VALIDATION_ERROR');
            expect(message).toBe('Validation failed');
        });
        it('formats message with params', () => {
            const message = (0, errorMessages_1.formatErrorMessage)('REQUIRED_FIELD', 'field', { field: 'email' });
            expect(message).toBe('email is required');
        });
        it('formats domain error messages', () => {
            const message = (0, errorMessages_1.formatErrorMessage)('INVALID_METRICS', 'range', {
                metric: 'stability',
                min: '0',
                max: '1'
            });
            expect(message).toBe('stability must be between 0 and 1');
        });
        it('formats auth error messages', () => {
            const message = (0, errorMessages_1.formatErrorMessage)('FORBIDDEN', 'permission', {
                resource: 'admin panel'
            });
            expect(message).toBe('Insufficient permissions for admin panel');
        });
        it('handles missing params gracefully', () => {
            const message = (0, errorMessages_1.formatErrorMessage)('NOT_FOUND', 'resource');
            expect(message).toBe(' not found');
        });
        it('preserves unmatched placeholders', () => {
            const message = (0, errorMessages_1.formatErrorMessage)('FORBIDDEN', 'permission', {
                other: 'value'
            });
            expect(message).toBe('Insufficient permissions for ');
        });
    });
    describe('Type Safety', () => {
        it('enforces valid error codes at compile time', () => {
            // @ts-expect-error - Invalid error code
            (0, errorMessages_1.formatErrorMessage)('INVALID_CODE');
            // @ts-expect-error - Invalid variant
            (0, errorMessages_1.formatErrorMessage)('VALIDATION_ERROR', 'invalid');
        });
    });
});
