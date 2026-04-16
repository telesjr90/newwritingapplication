import { ERROR_CODES } from '../../../constants/validation/errorCodes';
import { ERROR_MESSAGES, formatErrorMessage } from '../../../constants/validation/errorMessages';

describe('Error Messages', () => {
  describe('ERROR_MESSAGES', () => {
    it('has messages for all error codes', () => {
      Object.keys(ERROR_CODES).forEach(code => {
        expect(ERROR_MESSAGES).toHaveProperty(code);
        expect(ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES]).toHaveProperty('default');
      });
    });

    it('provides message variants', () => {
      expect(ERROR_MESSAGES.VALIDATION_ERROR).toHaveProperty('field');
      expect(ERROR_MESSAGES.INVALID_DOMAIN).toHaveProperty('name');
      expect(ERROR_MESSAGES.INVALID_DOMAIN).toHaveProperty('type');
      expect(ERROR_MESSAGES.INVALID_DOMAIN).toHaveProperty('metrics');
    });
  });

  describe('formatErrorMessage', () => {
    it('returns default message without params', () => {
      const message = formatErrorMessage('VALIDATION_ERROR');
      expect(message).toBe('Validation failed');
    });

    it('formats message with params', () => {
      const message = formatErrorMessage('REQUIRED_FIELD', 'field', { field: 'email' });
      expect(message).toBe('email is required');
    });

    it('formats domain error messages', () => {
      const message = formatErrorMessage('INVALID_METRICS', 'range', {
        metric: 'stability',
        min: '0',
        max: '1'
      });
      expect(message).toBe('stability must be between 0 and 1');
    });

    it('formats auth error messages', () => {
      const message = formatErrorMessage('FORBIDDEN', 'permission', {
        resource: 'admin panel'
      });
      expect(message).toBe('Insufficient permissions for admin panel');
    });

    it('handles missing params gracefully', () => {
      const message = formatErrorMessage('NOT_FOUND', 'resource');
      expect(message).toBe(' not found');
    });

    it('preserves unmatched placeholders', () => {
      const message = formatErrorMessage('FORBIDDEN', 'permission', {
        other: 'value'
      });
      expect(message).toBe('Insufficient permissions for ');
    });
  });

  describe('Type Safety', () => {
    it('enforces valid error codes at compile time', () => {
      // @ts-expect-error - Invalid error code
      formatErrorMessage('INVALID_CODE');

      // @ts-expect-error - Invalid variant
      formatErrorMessage('VALIDATION_ERROR', 'invalid');
    });
  });
}); 