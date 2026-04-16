"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errorCodes_1 = require("../../../constants/validation/errorCodes");
describe('Error Code Constants', () => {
    describe('ERROR_CODES', () => {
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
                'INTERNAL_SERVER_ERROR',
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
                expect(errorCodes_1.ERROR_CODES).toHaveProperty(code);
                expect(typeof errorCodes_1.ERROR_CODES[code]).toBe('string');
            });
        });
    });
    describe('ERROR_STATUS_MAP', () => {
        it('maps all error codes to valid HTTP status codes', () => {
            Object.entries(errorCodes_1.ERROR_STATUS_MAP).forEach(([code, status]) => {
                expect(Object.values(errorCodes_1.HTTP_STATUS_CODES)).toContain(status);
            });
        });
        it('maps validation errors to 400 Bad Request', () => {
            const validationErrors = [
                'VALIDATION_ERROR',
                'INVALID_INPUT',
                'REQUIRED_FIELD',
                'INVALID_FORMAT'
            ];
            validationErrors.forEach(code => {
                expect(errorCodes_1.ERROR_STATUS_MAP[code]).toBe(400);
            });
        });
        it('maps auth errors to appropriate status codes', () => {
            expect(errorCodes_1.ERROR_STATUS_MAP.INVALID_CREDENTIALS).toBe(401);
            expect(errorCodes_1.ERROR_STATUS_MAP.INVALID_TOKEN).toBe(401);
            expect(errorCodes_1.ERROR_STATUS_MAP.TOKEN_EXPIRED).toBe(401);
            expect(errorCodes_1.ERROR_STATUS_MAP.INSUFFICIENT_PERMISSIONS).toBe(403);
        });
        it('maps domain errors to 400 Bad Request', () => {
            const domainErrors = [
                'INVALID_DOMAIN',
                'INVALID_METRICS',
                'INVALID_RELATIONSHIP',
                'CIRCULAR_DEPENDENCY'
            ];
            domainErrors.forEach(code => {
                expect(errorCodes_1.ERROR_STATUS_MAP[code]).toBe(400);
            });
        });
    });
    describe('Type Safety', () => {
        it('ensures all error codes have status mappings', () => {
            const errorCodes = Object.keys(errorCodes_1.ERROR_CODES);
            const mappedCodes = Object.keys(errorCodes_1.ERROR_STATUS_MAP);
            expect(errorCodes.sort()).toEqual(mappedCodes.sort());
        });
    });
});
