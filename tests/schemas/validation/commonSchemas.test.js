"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commonSchemas_1 = require("../../../schemas/validation/commonSchemas");
describe('Common Schemas', () => {
    describe('email schema', () => {
        it('validates valid email addresses', () => {
            expect(commonSchemas_1.commonSchemas.email.validate('test@example.com').error).toBeUndefined();
        });
        it('rejects invalid email addresses', () => {
            expect(commonSchemas_1.commonSchemas.email.validate('invalid-email').error).toBeDefined();
        });
    });
    describe('password schema', () => {
        it('validates strong passwords', () => {
            expect(commonSchemas_1.commonSchemas.password.validate('Password123!').error).toBeUndefined();
        });
        it('rejects weak passwords', () => {
            expect(commonSchemas_1.commonSchemas.password.validate('weak').error).toBeDefined();
        });
    });
    describe('pagination schema', () => {
        it('applies default values', () => {
            const { value } = commonSchemas_1.commonSchemas.pagination.validate({});
            expect(value).toEqual({
                page: 1,
                limit: 20,
                order: 'asc'
            });
        });
        it('validates custom pagination', () => {
            const { value } = commonSchemas_1.commonSchemas.pagination.validate({
                page: 2,
                limit: 50,
                sort: 'name',
                order: 'desc'
            });
            expect(value).toEqual({
                page: 2,
                limit: 50,
                sort: 'name',
                order: 'desc'
            });
        });
        it('rejects invalid values', () => {
            expect(commonSchemas_1.commonSchemas.pagination.validate({
                page: 0,
                limit: 200
            }).error).toBeDefined();
        });
    });
    describe('dateRange schema', () => {
        it('validates valid date ranges', () => {
            expect(commonSchemas_1.commonSchemas.dateRange.validate({
                startDate: '2024-01-01',
                endDate: '2024-12-31'
            }).error).toBeUndefined();
        });
        it('rejects invalid date ranges', () => {
            expect(commonSchemas_1.commonSchemas.dateRange.validate({
                startDate: '2024-12-31',
                endDate: '2024-01-01'
            }).error).toBeDefined();
        });
    });
    describe('search schema', () => {
        it('validates search queries', () => {
            expect(commonSchemas_1.commonSchemas.search.validate({
                query: 'test',
                fields: ['name', 'description']
            }).error).toBeUndefined();
        });
        it('requires query field', () => {
            expect(commonSchemas_1.commonSchemas.search.validate({
                fields: ['name']
            }).error).toBeDefined();
        });
    });
});
