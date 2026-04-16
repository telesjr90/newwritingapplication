import {
  VALIDATION_ERROR_CODES,
  VALIDATION_ERROR_MESSAGES,
  ValidationErrorCode
} from '../../../constants/validation/errors';

describe('Validation Error Constants', () => {
  describe('VALIDATION_ERROR_CODES', () => {
    it('contains all required error codes', () => {
      const expectedCodes = [
        'VALIDATION_ERROR',
        'INVALID_INPUT',
        'REQUIRED_FIELD',
        'INVALID_FORMAT',
        'BAD_REQUEST',
        'UNAUTHORIZED',
        'FORBIDDEN',
        'NOT_FOUND',
        'CONFLICT',
        'UNPROCESSABLE_ENTITY',
        'INVALID_DOMAIN',
        'INVALID_METRICS',
        'INVALID_RELATIONSHIP',
        'CIRCULAR_DEPENDENCY',
        'INVALID_CREDENTIALS',
        'INVALID_TOKEN',
        'TOKEN_EXPIRED',
        'INSUFFICIENT_PERMISSIONS'
      ];

      expectedCodes.forEach(code => {
        expect(VALIDATION_ERROR_CODES).toHaveProperty(code);
      });
    });

    it('has matching messages for all codes', () => {
      Object.keys(VALIDATION_ERROR_CODES).forEach(code => {
        const messageKey = code as ValidationErrorCode;
        expect(VALIDATION_ERROR_MESSAGES).toHaveProperty(messageKey);
        expect(typeof VALIDATION_ERROR_MESSAGES[messageKey]).toBe('string');
      });
    });
  });

  describe('VALIDATION_ERROR_MESSAGES', () => {
    it('provides descriptive messages', () => {
      const messages = Object.values(VALIDATION_ERROR_MESSAGES);
      messages.forEach(message => {
        expect(typeof message).toBe('string');
        expect(message.length).toBeGreaterThan(0);
      });
    });

    it('maintains consistent message format', () => {
      const messages = Object.values(VALIDATION_ERROR_MESSAGES);
      messages.forEach(message => {
        // Messages should be sentence case and not end with a period
        expect(message[0]).toBe(message[0].toUpperCase());
        expect(message[message.length - 1]).not.toBe('.');
      });
    });
  });

  describe('Type Safety', () => {
    it('type checks ValidationErrorCode', () => {
      const code: ValidationErrorCode = 'VALIDATION_ERROR';
      expect(VALIDATION_ERROR_CODES[code]).toBe('VALIDATION_ERROR');

      // @ts-expect-error - Invalid error code
      const invalidCode: ValidationErrorCode = 'INVALID_CODE';
      expect(VALIDATION_ERROR_CODES[invalidCode as ValidationErrorCode]).toBeUndefined();
    });

    it('ensures all error codes have corresponding messages', () => {
      type MessageKeys = keyof typeof VALIDATION_ERROR_MESSAGES;
      type CodeKeys = keyof typeof VALIDATION_ERROR_CODES;

      const messageKeys = Object.keys(VALIDATION_ERROR_MESSAGES) as MessageKeys[];
      const codeKeys = Object.keys(VALIDATION_ERROR_CODES) as CodeKeys[];

      expect(messageKeys.sort()).toEqual(codeKeys.sort());
    });
  });
}); 