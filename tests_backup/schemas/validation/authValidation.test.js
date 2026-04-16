"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const authValidation_1 = require("../../../schemas/validation/authValidation");
const validationHelper_1 = require("../../helpers/validationHelper");
describe('Auth Validation Schemas', () => {
    describe('loginSchema', () => {
        it('validates valid login data', () => {
            (0, validationHelper_1.validateSuccess)(authValidation_1.loginSchema, {
                email: 'test@example.com',
                password: 'Password123!'
            });
        });
        it('requires valid email', () => {
            (0, validationHelper_1.validateError)(authValidation_1.loginSchema, { email: 'invalid-email', password: 'Password123!' }, 'Please enter a valid email address');
        });
        it('requires password', () => {
            (0, validationHelper_1.validateError)(authValidation_1.loginSchema, { email: 'test@example.com' }, 'Password is required');
        });
    });
    describe('registerSchema', () => {
        const validData = {
            email: 'test@example.com',
            password: 'Password123!',
            confirmPassword: 'Password123!',
            name: 'Test User'
        };
        it('validates valid registration data', () => {
            (0, validationHelper_1.validateSuccess)(authValidation_1.registerSchema, validData);
        });
        it('enforces password requirements', () => {
            const weakPasswords = [
                'short',
                'nouppercase123!',
                'NOLOWERCASE123!',
                'NoSpecialChar123',
                'NoNumber@abc'
            ];
            weakPasswords.forEach(password => {
                (0, validationHelper_1.validateError)(authValidation_1.registerSchema, { ...validData, password, confirmPassword: password }, 'Password must contain');
            });
        });
        it('requires matching passwords', () => {
            (0, validationHelper_1.validateError)(authValidation_1.registerSchema, { ...validData, confirmPassword: 'DifferentPass123!' }, 'Passwords must match');
        });
        it('validates name length', () => {
            (0, validationHelper_1.validateError)(authValidation_1.registerSchema, { ...validData, name: 'A' }, 'Name must be at least 2 characters long');
        });
    });
    describe('resetPasswordSchema', () => {
        const validData = {
            token: 'valid-token',
            password: 'NewPassword123!',
            confirmPassword: 'NewPassword123!'
        };
        it('validates valid reset password data', () => {
            (0, validationHelper_1.validateSuccess)(authValidation_1.resetPasswordSchema, validData);
        });
        it('requires token', () => {
            (0, validationHelper_1.validateError)(authValidation_1.resetPasswordSchema, { password: 'NewPassword123!', confirmPassword: 'NewPassword123!' }, 'Reset token is required');
        });
        it('requires matching passwords', () => {
            (0, validationHelper_1.validateError)(authValidation_1.resetPasswordSchema, { ...validData, confirmPassword: 'DifferentPass123!' }, 'Passwords must match');
        });
    });
    describe('forgotPasswordSchema', () => {
        it('validates valid email', () => {
            (0, validationHelper_1.validateSuccess)(authValidation_1.forgotPasswordSchema, {
                email: 'test@example.com'
            });
        });
        it('requires valid email format', () => {
            (0, validationHelper_1.validateError)(authValidation_1.forgotPasswordSchema, { email: 'invalid-email' }, 'Please enter a valid email address');
        });
    });
});
