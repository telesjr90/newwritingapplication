import { describe, it, expect } from 'vitest';
import { validateInput, analysisInputSchema, passwordSchema, loginSchema, userSchema } from '../core/validation';

describe('Validation Rules', () => {
  describe('analysisInputSchema', () => {
    it('validates valid analysis input', () => {
      const input = {
        text: 'Sample text for analysis',
        options: {
          depth: 2,
          includeMetadata: true
        }
      };

      expect(() => validateInput(analysisInputSchema)(input)).not.toThrow();
    });

    it('rejects invalid analysis input', () => {
      const input = {
        text: '', // Empty text
        options: {
          depth: -1 // Invalid depth
        }
      };

      expect(() => validateInput(analysisInputSchema)(input)).toThrow();
    });
  });

  describe('passwordSchema', () => {
    it('validates strong passwords', () => {
      const validPasswords = [
        'StrongP@ss123',
        'C0mpl3x!P@ssw0rd',
        'S3cur3P@ssphrase!'
      ];

      validPasswords.forEach(password => {
        expect(() => validateInput(passwordSchema)(password)).not.toThrow();
      });
    });

    it('rejects weak passwords', () => {
      const weakPasswords = [
        'short',
        'nodigits',
        'NO_LOWERCASE',
        'no_special_chars',
        '12345678'
      ];

      weakPasswords.forEach(password => {
        expect(() => validateInput(passwordSchema)(password)).toThrow();
      });
    });
  });

  describe('loginSchema', () => {
    it('validates valid login input', () => {
      const input = {
        email: 'test@example.com',
        password: 'ValidP@ss123'
      };

      expect(() => validateInput(loginSchema)(input)).not.toThrow();
    });

    it('rejects invalid login input', () => {
      const input = {
        email: 'invalid-email',
        password: 'short'
      };

      expect(() => validateInput(loginSchema)(input)).toThrow();
    });
  });

  describe('userSchema', () => {
    it('validates valid user data', () => {
      const input = {
        username: 'validuser',
        email: 'test@example.com',
        password: 'ValidP@ss123',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
          age: 30
        }
      };

      expect(() => validateInput(userSchema)(input)).not.toThrow();
    });

    it('rejects invalid user data', () => {
      const input = {
        username: 'sh', // Too short
        email: 'invalid-email',
        password: 'weak',
        profile: {
          firstName: '',
          lastName: '',
          age: -1
        }
      };

      expect(() => validateInput(userSchema)(input)).toThrow();
    });
  });
}); 