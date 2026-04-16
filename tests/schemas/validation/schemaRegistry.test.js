"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const schemaRegistry_1 = require("../../../schemas/validation/schemaRegistry");
describe('Schema Registry', () => {
    describe('common schemas', () => {
        describe('id schema', () => {
            it('validates valid ids', () => {
                const validIds = ['user-123', 'post_456', 'comment789'];
                validIds.forEach(id => {
                    const { error } = schemaRegistry_1.schemas.common.id.validate(id);
                    expect(error).toBeUndefined();
                });
            });
            it('rejects invalid ids', () => {
                const invalidIds = ['', 'ab', 'user@123', 'post#456'];
                invalidIds.forEach(id => {
                    const { error } = schemaRegistry_1.schemas.common.id.validate(id);
                    expect(error).toBeDefined();
                });
            });
        });
        describe('pagination schema', () => {
            it('applies default values', () => {
                const { value } = schemaRegistry_1.schemas.common.pagination.validate({});
                expect(value).toEqual({ page: 1, limit: 20 });
            });
            it('validates custom values', () => {
                const { value } = schemaRegistry_1.schemas.common.pagination.validate({ page: 2, limit: 50 });
                expect(value).toEqual({ page: 2, limit: 50 });
            });
            it('rejects invalid values', () => {
                const { error } = schemaRegistry_1.schemas.common.pagination.validate({ page: 0, limit: 200 });
                expect(error?.details).toHaveLength(2);
            });
        });
    });
    describe('auth schemas', () => {
        describe('login schema', () => {
            it('validates valid login data', () => {
                const { error } = schemaRegistry_1.schemas.auth.login.validate({
                    email: 'test@example.com',
                    password: 'password123'
                });
                expect(error).toBeUndefined();
            });
            it('rejects invalid email', () => {
                const { error } = schemaRegistry_1.schemas.auth.login.validate({
                    email: 'invalid-email',
                    password: 'password123'
                });
                expect(error?.details[0].path).toEqual(['email']);
            });
        });
        describe('register schema', () => {
            it('validates valid registration data', () => {
                const { error } = schemaRegistry_1.schemas.auth.register.validate({
                    email: 'test@example.com',
                    password: 'Password123',
                    name: 'Test User'
                });
                expect(error).toBeUndefined();
            });
            it('enforces password requirements', () => {
                const { error } = schemaRegistry_1.schemas.auth.register.validate({
                    email: 'test@example.com',
                    password: 'weakpass',
                    name: 'Test User'
                });
                expect(error?.details[0].message).toContain('must contain');
            });
        });
    });
    describe('domain schemas', () => {
        it('exports all required domain schemas', () => {
            expect(schemaRegistry_1.schemas.domain.create).toBeDefined();
            expect(schemaRegistry_1.schemas.domain.update).toBeDefined();
            expect(schemaRegistry_1.schemas.domain.query).toBeDefined();
        });
    });
});
