import {
  createValidationError,
  createFieldValidationError,
  createDomainValidationError,
  createMetricsValidationError,
  createAuthValidationError,
  isValidationError,
  getValidationErrorCode,
  getValidationErrorDetails
} from '../../../utils/validation/errorUtils';
import { ValidationError } from '../../../types/validation/errors';

describe('Error Utils', () => {
  describe('createValidationError', () => {
    it('creates basic validation error', () => {
      const error = createValidationError('VALIDATION_ERROR');
      expect(error.message).toBe('Validation failed');
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.details).toEqual([]);
    });

    it('creates error with details', () => {
      const details = [{
        path: ['test'],
        message: 'Test error',
        type: 'test.error'
      }];
      const error = createValidationError('INVALID_INPUT', details);
      expect(error.details).toEqual(details);
    });

    it('formats message with params', () => {
      const error = createValidationError('NOT_FOUND', undefined, { resource: 'User' });
      expect(error.message).toBe('Not found');
    });
  });

  describe('createFieldValidationError', () => {
    it('creates field-specific error', () => {
      const error = createFieldValidationError('email', 'REQUIRED_FIELD');
      expect(error.message).toBe('email is required');
      expect(error.details[0].path).toEqual(['email']);
    });
  });

  describe('createDomainValidationError', () => {
    it('creates domain validation errors', () => {
      const nameError = createDomainValidationError('name');
      expect(nameError.message).toBe('Invalid domain name');
      expect(nameError.code).toBe('INVALID_DOMAIN');

      const typeError = createDomainValidationError('type');
      expect(typeError.message).toBe('Invalid domain type');
    });
  });

  describe('createMetricsValidationError', () => {
    it('creates metrics validation error', () => {
      const error = createMetricsValidationError('stability', 0, 1);
      expect(error.message).toBe('stability must be between 0 and 1');
      expect(error.code).toBe('INVALID_METRICS');
    });
  });

  describe('createAuthValidationError', () => {
    it('creates auth validation errors', () => {
      const credentialsError = createAuthValidationError('INVALID_CREDENTIALS', 'email');
      expect(credentialsError.message).toBe('Invalid email address');

      const tokenError = createAuthValidationError('INVALID_TOKEN', 'format');
      expect(tokenError.message).toBe('Invalid token format');
    });
  });

  describe('error type guards', () => {
    it('identifies validation errors', () => {
      const validationError = new ValidationError('Test');
      const regularError = new Error('Test');

      expect(isValidationError(validationError)).toBe(true);
      expect(isValidationError(regularError)).toBe(false);
    });

    it('gets error code', () => {
      const validationError = createValidationError('BAD_REQUEST');
      const regularError = new Error('Test');

      expect(getValidationErrorCode(validationError)).toBe('BAD_REQUEST');
      expect(getValidationErrorCode(regularError)).toBe('UNKNOWN_ERROR');
    });

    it('gets error details', () => {
      const details = [{
        path: ['test'],
        message: 'Test error',
        type: 'test.error'
      }];
      const validationError = createValidationError('VALIDATION_ERROR', details);
      const regularError = new Error('Test');

      expect(getValidationErrorDetails(validationError)).toEqual(details);
      expect(getValidationErrorDetails(regularError)).toEqual([]);
    });
  });
}); 