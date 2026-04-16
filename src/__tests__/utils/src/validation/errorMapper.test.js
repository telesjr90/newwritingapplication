"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = require("joi");
const errorMapper_1 = require("../../../utils/validation/errorMapper");
const errors_1 = require("../../../types/validation/errors");
describe('Error Mapper', () => {
    describe('mapJoiError', () => {
        it('maps required field error', () => {
            const joiError = new joi_1.ValidationError('field is required', {
                details: [{
                        message: 'field is required',
                        path: ['field'],
                        type: 'any.required'
                    }]
            });
            const error = (0, errorMapper_1.mapJoiError)(joiError);
            expect(error).toBeInstanceOf(errors_1.ValidationError);
            expect(error.code).toBe('REQUIRED_FIELD');
        });
        it('maps format error', () => {
            const joiError = new joi_1.ValidationError('invalid format', {
                details: [{
                        message: 'invalid format',
                        path: ['field'],
                        type: 'string.format'
                    }]
            });
            const error = (0, errorMapper_1.mapJoiError)(joiError);
            expect(error.code).toBe('INVALID_FORMAT');
        });
        it('maps domain error', () => {
            const joiError = new joi_1.ValidationError('invalid domain', {
                details: [{
                        message: 'invalid domain',
                        path: ['domain'],
                        type: 'domain.invalid'
                    }]
            });
            const error = (0, errorMapper_1.mapJoiError)(joiError);
            expect(error.code).toBe('INVALID_DOMAIN');
        });
        it('preserves error details', () => {
            const details = [{
                    message: 'test message',
                    path: ['test'],
                    type: 'test.error'
                }];
            const joiError = new joi_1.ValidationError('test error', { details });
            const error = (0, errorMapper_1.mapJoiError)(joiError);
            expect(error.details).toEqual([{
                    message: 'test message',
                    path: ['test'],
                    type: 'test.error'
                }]);
        });
    });
    describe('mapHttpError', () => {
        it('maps HTTP status codes to validation errors', () => {
            expect((0, errorMapper_1.mapHttpError)(400).code).toBe('BAD_REQUEST');
            expect((0, errorMapper_1.mapHttpError)(401).code).toBe('UNAUTHORIZED');
            expect((0, errorMapper_1.mapHttpError)(403).code).toBe('FORBIDDEN');
            expect((0, errorMapper_1.mapHttpError)(404).code).toBe('NOT_FOUND');
            expect((0, errorMapper_1.mapHttpError)(409).code).toBe('CONFLICT');
            expect((0, errorMapper_1.mapHttpError)(422).code).toBe('UNPROCESSABLE_ENTITY');
            expect((0, errorMapper_1.mapHttpError)(500).code).toBe('INTERNAL_SERVER_ERROR');
        });
        it('uses custom error messages', () => {
            const error = (0, errorMapper_1.mapHttpError)(404, 'Custom not found message');
            expect(error.message).toBe('Custom not found message');
        });
        it('uses default error messages when not provided', () => {
            const error = (0, errorMapper_1.mapHttpError)(404);
            expect(error.message).toBe('Not Found');
        });
    });
});
