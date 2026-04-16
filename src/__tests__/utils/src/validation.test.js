"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const validation_1 = require("../../utils/validation");
describe('Validation Rules', () => {
    describe('analysisInputSchema', () => {
        it('validates valid analysis input', () => {
            const input = {
                text: 'Sample text',
                options: {
                    sensitivity: 0.8,
                    contextWindow: 100,
                    language: 'en'
                }
            };
            expect(() => (0, validation_1.validateInput)(validation_1.analysisInputSchema)(input)).not.toThrow();
        });
        it('rejects invalid analysis input', () => {
            const input = {
                text: '', // Empty text
                options: {
                    sensitivity: 2, // Out of range
                    contextWindow: -1 // Negative
                }
            };
            expect(() => (0, validation_1.validateInput)(validation_1.analysisInputSchema)(input)).toThrow();
        });
    });
    describe('passwordSchema', () => {
        it('validates strong passwords', () => {
            const validPasswords = [
                'StrongP@ss1',
                'C0mplex!Pass',
                'Sup3r$ecure'
            ];
            validPasswords.forEach(password => {
                expect(() => (0, validation_1.validateInput)(validation_1.passwordSchema)(password)).not.toThrow();
            });
        });
        it('rejects weak passwords', () => {
            const invalidPasswords = [
                'weak', // Too short
                'nodigits!A', // No numbers
                'no-upper-1', // No uppercase
                'NO-LOWER-1', // No lowercase
                'NoSpecial1' // No special chars
            ];
            invalidPasswords.forEach(password => {
                expect(() => (0, validation_1.validateInput)(validation_1.passwordSchema)(password)).toThrow();
            });
        });
    });
    describe('loginSchema', () => {
        it('validates valid login input', () => {
            const input = {
                email: 'test@example.com',
                password: 'StrongP@ss1',
                rememberMe: true
            };
            expect(() => (0, validation_1.validateInput)(validation_1.loginSchema)(input)).not.toThrow();
        });
        it('rejects invalid login input', () => {
            const input = {
                email: 'invalid-email',
                password: 'weak',
                rememberMe: 'yes' // Should be boolean
            };
            expect(() => (0, validation_1.validateInput)(validation_1.loginSchema)(input)).toThrow();
        });
    });
    describe('userSchema', () => {
        it('validates valid user data', () => {
            const input = {
                id: '123e4567-e89b-12d3-a456-426614174000',
                email: 'user@example.com',
                role: 'analyst',
                permissions: ['read', 'write'],
                profile: {
                    name: 'John Doe',
                    title: 'Senior Analyst',
                    organization: 'ACME Corp'
                }
            };
            expect(() => (0, validation_1.validateInput)(validation_1.userSchema)(input)).not.toThrow();
        });
        it('rejects invalid user data', () => {
            const input = {
                id: 'invalid-uuid',
                email: 'invalid-email',
                role: 'invalid-role',
                permissions: 'not-an-array',
                profile: {
                    name: '', // Too short
                    title: 'x'.repeat(101) // Too long
                }
            };
            expect(() => (0, validation_1.validateInput)(validation_1.userSchema)(input)).toThrow();
        });
    });
});
