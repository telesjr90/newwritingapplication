"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errors_1 = require("../../../constants/validation/errors");
describe('Validation Error Constants', () => {
    describe('VALIDATION_ERROR_CODES', () => {
        it('contains all required error codes', () => {
            const expectedCodes = [
                'VALIDATION_ERROR',
                'INVALID_INPUT',
                'REQUIRED_FIELD',
                'INVALID_FORMAT',
                'BAD_REQUEST',
                'UNAUTHORIZED',
                'FORBIDDEN',
                'NOT_FOUND',
                'CONFLICT',
                'UNPROCESSABLE_ENTITY',
                'INVALID_DOMAIN',
                'INVALID_METRICS',
                'INVALID_RELATIONSHIP',
                'CIRCULAR_DEPENDENCY',
                'INVALID_CREDENTIALS',
                'INVALID_TOKEN',
                'TOKEN_EXPIRED',
                'INSUFFICIENT_PERMISSIONS'
            ];
            expectedCodes.forEach(code => {
                expect(errors_1.VALIDATION_ERROR_CODES).toHaveProperty(code);
            });
        });
        it('has matching messages for all codes', () => {
            Object.keys(errors_1.VALIDATION_ERROR_CODES).forEach(code => {
                const messageKey = code;
                expect(errors_1.VALIDATION_ERROR_MESSAGES).toHaveProperty(messageKey);
                expect(typeof errors_1.VALIDATION_ERROR_MESSAGES[messageKey]).toBe('string');
            });
        });
    });
    describe('VALIDATION_ERROR_MESSAGES', () => {
        it('provides descriptive messages', () => {
            const messages = Object.values(errors_1.VALIDATION_ERROR_MESSAGES);
            messages.forEach(message => {
                expect(typeof message).toBe('string');
                expect(message.length).toBeGreaterThan(0);
            });
        });
        it('maintains consistent message format', () => {
            const messages = Object.values(errors_1.VALIDATION_ERROR_MESSAGES);
            messages.forEach(message => {
                // Messages should be sentence case and not end with a period
                expect(message[0]).toBe(message[0].toUpperCase());
                expect(message[message.length - 1]).not.toBe('.');
            });
        });
    });
    describe('Type Safety', () => {
        it('type checks ValidationErrorCode', () => {
            const code = 'VALIDATION_ERROR';
            expect(errors_1.VALIDATION_ERROR_CODES[code]).toBe('VALIDATION_ERROR');
            // @ts-expect-error - Invalid error code
            const invalidCode = 'INVALID_CODE';
            expect(errors_1.VALIDATION_ERROR_CODES[invalidCode]).toBeUndefined();
        });
        it('ensures all error codes have corresponding messages', () => {
            const messageKeys = Object.keys(errors_1.VALIDATION_ERROR_MESSAGES);
            const codeKeys = Object.keys(errors_1.VALIDATION_ERROR_CODES);
            expect(messageKeys.sort()).toEqual(codeKeys.sort());
        });
    });
});
