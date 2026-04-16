import { BeliefValidationError, BeliefSystemError, BeliefAuthenticationError, BeliefRateLimitError } from '../errors/types';
import { ValidationUtils } from '../utils/validation';
import { z } from 'zod';

describe('Error Types', () => {
  test('BeliefValidationError has correct properties', () => {
    const error = new BeliefValidationError('Invalid input', { field: 'username' });
    expect(error.name).toBe('BeliefValidationError');
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.message).toBe('Invalid input');
    expect(error.details).toEqual({ field: 'username' });
  });

  test('BeliefSystemError has correct properties', () => {
    const error = new BeliefSystemError('System failure', { component: 'auth' });
    expect(error.name).toBe('BeliefSystemError');
    expect(error.code).toBe('SYSTEM_ERROR');
    expect(error.message).toBe('System failure');
    expect(error.details).toEqual({ component: 'auth' });
  });
});

describe('ValidationUtils', () => {
  const testSchema = z.object({
    name: z.string().min(2),
    age: z.number().min(0)
  });

  test('validate returns success for valid data', () => {
    const result = ValidationUtils.validate(testSchema, {
      name: 'John',
      age: 25
    });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ name: 'John', age: 25 });
    expect(result.error).toBeUndefined();
  });

  test('validate returns error for invalid data', () => {
    const result = ValidationUtils.validate(testSchema, {
      name: 'J',
      age: -1
    });
    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
    expect(result.error).toBeDefined();
  });

  test('validateOrThrow throws for invalid data', () => {
    expect(() => {
      ValidationUtils.validateOrThrow(testSchema, {
        name: 'J',
        age: -1
      });
    }).toThrow(BeliefValidationError);
  });

  test('isValidString validates strings correctly', () => {
    expect(ValidationUtils.isValidString('test')).toBe(true);
    expect(ValidationUtils.isValidString('')).toBe(false);
    expect(ValidationUtils.isValidString(' ')).toBe(false);
    expect(ValidationUtils.isValidString(123)).toBe(false);
  });

  test('isValidNumber validates numbers correctly', () => {
    expect(ValidationUtils.isValidNumber(123)).toBe(true);
    expect(ValidationUtils.isValidNumber(-123)).toBe(true);
    expect(ValidationUtils.isValidNumber(0)).toBe(true);
    expect(ValidationUtils.isValidNumber(NaN)).toBe(false);
    expect(ValidationUtils.isValidNumber('123')).toBe(false);
  });

  test('isValidArray validates arrays correctly', () => {
    const isString = (x: unknown): x is string => typeof x === 'string';
    expect(ValidationUtils.isValidArray(['a', 'b'], isString)).toBe(true);
    expect(ValidationUtils.isValidArray([1, 2], isString)).toBe(false);
    expect(ValidationUtils.isValidArray([], isString)).toBe(true);
    expect(ValidationUtils.isValidArray('not array', isString)).toBe(false);
  });
}); 