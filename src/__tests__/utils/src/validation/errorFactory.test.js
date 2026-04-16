"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errorFactory_1 = require("../../../utils/validation/errorFactory");
describe('ValidationErrorFactory', () => {
    describe('create', () => {
        it('creates basic validation error', () => {
            const error = errorFactory_1.ValidationErrorFactory.create('Test error');
            expect(error.message).toBe('Test error');
            expect(error.code).toBe('VALIDATION_ERROR');
            expect(error.details).toEqual([]);
        });
        it('creates error with custom options', () => {
            const details = [{
                    path: ['test'],
                    message: 'Test message',
                    type: 'test.error'
                }];
            const error = errorFactory_1.ValidationErrorFactory.create('Test error', {
                code: 'CUSTOM_ERROR',
                details,
                requestId: 'test-123'
            });
            expect(error.code).toBe('CUSTOM_ERROR');
            expect(error.details).toEqual(details);
            expect(error.requestId).toBe('test-123');
        });
    });
    describe('fromJoi', () => {
        it('creates error from Joi validation error', () => {
            const joiError = new Error('Validation failed');
            joiError.details = [{
                    path: ['field'],
                    message: 'Invalid field',
                    type: 'field.invalid'
                }];
            const error = errorFactory_1.ValidationErrorFactory.fromJoi(joiError);
            expect(error.message).toBe('Validation failed');
            expect(error.details).toEqual(joiError.details);
        });
    });
    describe('HTTP error helpers', () => {
        it('creates bad request error', () => {
            const error = errorFactory_1.ValidationErrorFactory.badRequest('Invalid input');
            expect(error.code).toBe('BAD_REQUEST');
            expect(error.message).toBe('Invalid input');
        });
        it('creates unauthorized error', () => {
            const error = errorFactory_1.ValidationErrorFactory.unauthorized();
            expect(error.code).toBe('UNAUTHORIZED');
            expect(error.message).toBe('Unauthorized');
        });
        it('creates forbidden error', () => {
            const error = errorFactory_1.ValidationErrorFactory.forbidden();
            expect(error.code).toBe('FORBIDDEN');
            expect(error.message).toBe('Forbidden');
        });
        it('creates not found error', () => {
            const error = errorFactory_1.ValidationErrorFactory.notFound();
            expect(error.code).toBe('NOT_FOUND');
            expect(error.message).toBe('Not Found');
        });
        it('creates conflict error', () => {
            const error = errorFactory_1.ValidationErrorFactory.conflict('Resource already exists');
            expect(error.code).toBe('CONFLICT');
            expect(error.message).toBe('Resource already exists');
        });
        it('creates unprocessable entity error', () => {
            const error = errorFactory_1.ValidationErrorFactory.unprocessableEntity('Invalid state');
            expect(error.code).toBe('UNPROCESSABLE_ENTITY');
            expect(error.message).toBe('Invalid state');
        });
    });
});
