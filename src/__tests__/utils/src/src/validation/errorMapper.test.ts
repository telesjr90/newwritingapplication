import { ValidationError as JoiValidationError } from 'joi';
import { mapJoiError, mapHttpError } from '../../../utils/validation/errorMapper';
import { ValidationError } from '../../../types/validation/errors';

describe('Error Mapper', () => {
  describe('mapJoiError', () => {
    it('maps required field error', () => {
      const joiError = new JoiValidationError('field is required', {
        details: [{
          message: 'field is required',
          path: ['field'],
          type: 'any.required'
        }]
      });

      const error = mapJoiError(joiError);
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.code).toBe('REQUIRED_FIELD');
    });

    it('maps format error', () => {
      const joiError = new JoiValidationError('invalid format', {
        details: [{
          message: 'invalid format',
          path: ['field'],
          type: 'string.format'
        }]
      });

      const error = mapJoiError(joiError);
      expect(error.code).toBe('INVALID_FORMAT');
    });

    it('maps domain error', () => {
      const joiError = new JoiValidationError('invalid domain', {
        details: [{
          message: 'invalid domain',
          path: ['domain'],
          type: 'domain.invalid'
        }]
      });

      const error = mapJoiError(joiError);
      expect(error.code).toBe('INVALID_DOMAIN');
    });

    it('preserves error details', () => {
      const details = [{
        message: 'test message',
        path: ['test'],
        type: 'test.error'
      }];

      const joiError = new JoiValidationError('test error', { details });
      const error = mapJoiError(joiError);

      expect(error.details).toEqual([{
        message: 'test message',
        path: ['test'],
        type: 'test.error'
      }]);
    });
  });

  describe('mapHttpError', () => {
    it('maps HTTP status codes to validation errors', () => {
      expect(mapHttpError(400).code).toBe('BAD_REQUEST');
      expect(mapHttpError(401).code).toBe('UNAUTHORIZED');
      expect(mapHttpError(403).code).toBe('FORBIDDEN');
      expect(mapHttpError(404).code).toBe('NOT_FOUND');
      expect(mapHttpError(409).code).toBe('CONFLICT');
      expect(mapHttpError(422).code).toBe('UNPROCESSABLE_ENTITY');
      expect(mapHttpError(500).code).toBe('INTERNAL_SERVER_ERROR');
    });

    it('uses custom error messages', () => {
      const error = mapHttpError(404, 'Custom not found message');
      expect(error.message).toBe('Custom not found message');
    });

    it('uses default error messages when not provided', () => {
      const error = mapHttpError(404);
      expect(error.message).toBe('Not Found');
    });
  });
}); 