import {
  createValidationError,
  createValidationErrorWithDetails,
  createValidationErrorWithRequestId,
  validateErrorResponse,
  validateErrorDetails,
  validateErrorCode,
  validateErrorMessage
} from './validationErrorHelper';
import { ValidationDetail } from '../../types/validation/joi';

describe('ValidationErrorHelper', () => {
  describe('createValidationError', () => {
    it('creates basic validation error', () => {
      const error = createValidationError('Test error');
      expect(error.message).toBe('Test error');
      expect(error.code).toBe('VALIDATION_ERROR');
    });

    it('creates error with custom code', () => {
      const error = createValidationError('Test error', 'CUSTOM_ERROR');
      expect(error.code).toBe('CUSTOM_ERROR');
    });
  });

  describe('createValidationErrorWithDetails', () => {
    it('creates error with details', () => {
      const details: ValidationDetail[] = [{
        path: ['test'],
        message: 'Test message',
        type: 'test.error'
      }];

      const error = createValidationErrorWithDetails('Test error', details);
      expect(error.details).toEqual(details);
    });
  });

  describe('createValidationErrorWithRequestId', () => {
    it('creates error with request ID', () => {
      const error = createValidationErrorWithRequestId('Test error', 'req-123');
      expect(error.requestId).toBe('req-123');
    });
  });

  describe('validation helpers', () => {
    const testError = createValidationError('Test error', 'TEST_ERROR');
    const testDetails: ValidationDetail[] = [{
      path: ['test'],
      message: 'Test message',
      type: 'test.error'
    }];

    it('validates error response', () => {
      validateErrorResponse(testError, {
        message: 'Test error',
        code: 'TEST_ERROR'
      });
    });

    it('validates error details', () => {
      const error = createValidationErrorWithDetails('Test error', testDetails);
      validateErrorDetails(error, testDetails);
    });

    it('validates error code', () => {
      validateErrorCode(testError, 'TEST_ERROR');
    });

    it('validates error message', () => {
      validateErrorMessage(testError, 'Test error');
    });
  });
}); 