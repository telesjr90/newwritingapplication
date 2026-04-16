"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ValidationService } from '../../services/validation';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Validation Service Integration', () => {
    let validationService;
    const testSchema = {
        type: 'object',
        properties: {
            name: { type: 'string', minLength: 2 },
            age: { type: 'number', minimum: 0 },
            email: { type: 'string', format: 'email' }
        },
        required: ['name', 'email']
    };

    beforeEach(() => {
        vi.clearAllMocks();
        validationService = new ValidationService();
    });

    it('validates data against schema', async () => {
        const validData = {
            name: 'John',
            age: 30,
            email: 'john@example.com'
        };

        const result = await validationService.validate(validData, testSchema);
        expect(result.valid).toBe(true);
        expect(monitoring.logEvent).toHaveBeenCalledWith('validation_success', expect.any(Object));
    });

    it('detects validation errors', async () => {
        const invalidData = {
            name: 'J',
            age: -1,
            email: 'invalid-email'
        };

        const result = await validationService.validate(invalidData, testSchema);
        expect(result.valid).toBe(false);
        expect(result.errors).toEqual(expect.arrayContaining([
            expect.objectContaining({ field: 'name' }),
            expect.objectContaining({ field: 'age' }),
            expect.objectContaining({ field: 'email' })
        ]));
    });

    it('handles custom validation rules', async () => {
        const customRule = {
            name: 'password_strength',
            validate: (value) => {
                const hasUpperCase = /[A-Z]/.test(value);
                const hasNumber = /[0-9]/.test(value);
                return hasUpperCase && hasNumber;
            },
            message: 'Password must contain uppercase letter and number'
        };

        await validationService.addCustomRule(customRule);
        const schema = {
            type: 'object',
            properties: {
                password: { type: 'string', customRule: 'password_strength' }
            }
        };

        const result = await validationService.validate({ password: 'weakpassword' }, schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0].message).toBe(customRule.message);
    });

    it('supports conditional validation', async () => {
        const schema = {
            type: 'object',
            properties: {
                userType: { type: 'string', enum: ['individual', 'company'] },
                companyName: { type: 'string' },
                taxId: { type: 'string' }
            },
            if: {
                properties: { userType: { const: 'company' } }
            },
            then: {
                required: ['companyName', 'taxId']
            }
        };

        const companyData = {
            userType: 'company',
            companyName: 'Acme Inc'
            // Missing taxId
        };

        const result = await validationService.validate(companyData, schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0].field).toBe('taxId');
    });

    it('validates array items', async () => {
        const schema = {
            type: 'object',
            properties: {
                tags: {
                    type: 'array',
                    items: { type: 'string', minLength: 2 },
                    minItems: 1
                }
            }
        };

        const invalidData = {
            tags: ['a', '']
        };

        const result = await validationService.validate(invalidData, schema);
        expect(result.valid).toBe(false);
        expect(result.errors).toEqual(expect.arrayContaining([
            expect.objectContaining({ field: 'tags[0]' }),
            expect.objectContaining({ field: 'tags[1]' })
        ]));
    });

    it('handles nested object validation', async () => {
        const schema = {
            type: 'object',
            properties: {
                user: {
                    type: 'object',
                    properties: {
                        address: {
                            type: 'object',
                            properties: {
                                street: { type: 'string' },
                                city: { type: 'string' }
                            },
                            required: ['street', 'city']
                        }
                    }
                }
            }
        };

        const invalidData = {
            user: {
                address: {
                    street: '123 Main St'
                    // Missing city
                }
            }
        };

        const result = await validationService.validate(invalidData, schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0].field).toBe('user.address.city');
    });

    it('supports custom error messages', async () => {
        const schema = {
            type: 'object',
            properties: {
                username: {
                    type: 'string',
                    pattern: '^[a-zA-Z0-9]+$',
                    errorMessage: {
                        pattern: 'Username must contain only letters and numbers'
                    }
                }
            }
        };

        const result = await validationService.validate({ username: 'user@name' }, schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0].message).toBe(schema.properties.username.errorMessage.pattern);
    });

    it('validates data transformations', async () => {
        const schema = {
            type: 'object',
            properties: {
                price: {
                    type: 'number',
                    transform: value => parseFloat(value)
                }
            }
        };

        const result = await validationService.validate({ price: '123.45' }, schema);
        expect(result.valid).toBe(true);
        expect(result.data.price).toBe(123.45);
    });

    it('handles validation with references', async () => {
        const schema = {
            type: 'object',
            properties: {
                password: { type: 'string' },
                confirmPassword: {
                    type: 'string',
                    const: { $data: '1/password' }
                }
            }
        };

        const result = await validationService.validate({
            password: 'secret123',
            confirmPassword: 'different123'
        }, schema);

        expect(result.valid).toBe(false);
        expect(result.errors[0].field).toBe('confirmPassword');
    });

    it('supports async validation rules', async () => {
        const asyncRule = {
            name: 'unique_email',
            validate: async (value) => {
                const existing = await db.users.findOne({ email: value });
                return !existing;
            },
            message: 'Email already exists'
        };

        await validationService.addCustomRule(asyncRule);
        const schema = {
            type: 'object',
            properties: {
                email: { type: 'string', format: 'email', customRule: 'unique_email' }
            }
        };

        db.users.findOne.mockResolvedValue({ email: 'existing@example.com' });
        const result = await validationService.validate({ email: 'existing@example.com' }, schema);
        
        expect(result.valid).toBe(false);
        expect(result.errors[0].message).toBe(asyncRule.message);
    });
}); 