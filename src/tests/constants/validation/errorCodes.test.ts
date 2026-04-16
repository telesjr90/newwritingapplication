import { ERROR_CODES, ERROR_STATUS_MAP, HTTP_STATUS_CODES } from '../../../constants/validation/errorCodes';

describe('Error Code Constants', () => {
  describe('ERROR_CODES', () => {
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
        'INTERNAL_SERVER_ERROR',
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
        expect(ERROR_CODES).toHaveProperty(code);
        expect(typeof ERROR_CODES[code as keyof typeof ERROR_CODES]).toBe('string');
      });
    });
  });

  describe('ERROR_STATUS_MAP', () => {
    it('maps all error codes to valid HTTP status codes', () => {
      Object.entries(ERROR_STATUS_MAP).forEach(([code, status]) => {
        expect(Object.values(HTTP_STATUS_CODES)).toContain(status);
      });
    });

    it('maps validation errors to 400 Bad Request', () => {
      const validationErrors = [
        'VALIDATION_ERROR',
        'INVALID_INPUT',
        'REQUIRED_FIELD',
        'INVALID_FORMAT'
      ];

      validationErrors.forEach(code => {
        expect(ERROR_STATUS_MAP[code as keyof typeof ERROR_CODES]).toBe(400);
      });
    });

    it('maps auth errors to appropriate status codes', () => {
      expect(ERROR_STATUS_MAP.INVALID_CREDENTIALS).toBe(401);
      expect(ERROR_STATUS_MAP.INVALID_TOKEN).toBe(401);
      expect(ERROR_STATUS_MAP.TOKEN_EXPIRED).toBe(401);
      expect(ERROR_STATUS_MAP.INSUFFICIENT_PERMISSIONS).toBe(403);
    });

    it('maps domain errors to 400 Bad Request', () => {
      const domainErrors = [
        'INVALID_DOMAIN',
        'INVALID_METRICS',
        'INVALID_RELATIONSHIP',
        'CIRCULAR_DEPENDENCY'
      ];

      domainErrors.forEach(code => {
        expect(ERROR_STATUS_MAP[code as keyof typeof ERROR_CODES]).toBe(400);
      });
    });
  });

  describe('Type Safety', () => {
    it('ensures all error codes have status mappings', () => {
      const errorCodes = Object.keys(ERROR_CODES);
      const mappedCodes = Object.keys(ERROR_STATUS_MAP);

      expect(errorCodes.sort()).toEqual(mappedCodes.sort());
    });
  });
}); 