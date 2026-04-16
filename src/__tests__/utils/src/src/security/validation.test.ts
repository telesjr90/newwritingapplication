import { SecurityValidation, SecuritySchemas } from '../../../utils/security/validation';
import { BeliefSanitizationError, BeliefValidationError } from '../../../errors/types';

describe('SecurityValidation', () => {
  let validator: SecurityValidation;

  beforeEach(() => {
    validator = new SecurityValidation();
  });

  describe('sanitizeHtml', () => {
    it('should sanitize HTML content', () => {
      const input = '<p>Hello <script>alert("xss")</script>World</p>';
      const sanitized = validator.sanitizeHtml(input);
      expect(sanitized).toBe('<p>Hello World</p>');
    });

    it('should allow configured HTML tags', () => {
      const input = '<p><strong>Hello</strong> <em>World</em></p>';
      const sanitized = validator.sanitizeHtml(input);
      expect(sanitized).toBe(input);
    });

    it('should remove disallowed HTML tags', () => {
      const input = '<p>Hello</p><iframe src="evil.com"></iframe>';
      const sanitized = validator.sanitizeHtml(input);
      expect(sanitized).toBe('<p>Hello</p>');
    });

    it('should throw BeliefSanitizationError for invalid input', () => {
      expect(() => validator.sanitizeHtml(null as any)).toThrow(BeliefSanitizationError);
    });
  });

  describe('validateEmail', () => {
    it('should validate correct email addresses', () => {
      const email = 'test@example.com';
      expect(validator.validateEmail(email)).toBe(email);
    });

    it('should throw BeliefValidationError for invalid email', () => {
      expect(() => validator.validateEmail('invalid-email')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for email exceeding max length', () => {
      const longEmail = 'a'.repeat(255) + '@example.com';
      expect(() => validator.validateEmail(longEmail)).toThrow(BeliefValidationError);
    });
  });

  describe('validatePassword', () => {
    it('should validate correct passwords', () => {
      const password = 'Test123!@#';
      expect(validator.validatePassword(password)).toBe(password);
    });

    it('should throw BeliefValidationError for password without uppercase', () => {
      expect(() => validator.validatePassword('test123!@#')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for password without lowercase', () => {
      expect(() => validator.validatePassword('TEST123!@#')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for password without numbers', () => {
      expect(() => validator.validatePassword('TestTest!@#')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for password without special characters', () => {
      expect(() => validator.validatePassword('Test12345')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for short password', () => {
      expect(() => validator.validatePassword('Test1!')).toThrow(BeliefValidationError);
    });
  });

  describe('validateUsername', () => {
    it('should validate correct usernames', () => {
      const username = 'john_doe-123';
      expect(validator.validateUsername(username)).toBe(username);
    });

    it('should throw BeliefValidationError for username with special characters', () => {
      expect(() => validator.validateUsername('john@doe')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for short username', () => {
      expect(() => validator.validateUsername('jo')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for long username', () => {
      expect(() => validator.validateUsername('a'.repeat(31))).toThrow(BeliefValidationError);
    });
  });

  describe('validateUrl', () => {
    it('should validate correct URLs', () => {
      const url = 'https://example.com/path?query=1';
      expect(validator.validateUrl(url)).toBe(url);
    });

    it('should throw BeliefValidationError for invalid URL', () => {
      expect(() => validator.validateUrl('not-a-url')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for non-HTTP(S) URL', () => {
      expect(() => validator.validateUrl('ftp://example.com')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for URL exceeding max length', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(2048);
      expect(() => validator.validateUrl(longUrl)).toThrow(BeliefValidationError);
    });
  });

  describe('validateText', () => {
    it('should validate text within length limits', () => {
      const text = 'Hello, World!';
      expect(validator.validateText(text)).toBe(text);
    });

    it('should throw BeliefValidationError for empty text', () => {
      expect(() => validator.validateText('')).toThrow(BeliefValidationError);
    });

    it('should throw BeliefValidationError for text exceeding max length', () => {
      const longText = 'a'.repeat(10001);
      expect(() => validator.validateText(longText)).toThrow(BeliefValidationError);
    });

    it('should validate text against custom pattern', () => {
      const validator = new SecurityValidation({
        pattern: /^[A-Z][a-z]+$/,
      });
      expect(validator.validateText('Hello')).toBe('Hello');
      expect(() => validator.validateText('hello')).toThrow(BeliefValidationError);
    });
  });

  describe('sanitizeAndValidate', () => {
    it('should sanitize and validate input', () => {
      const input = '<p>test@example.com</p>';
      const result = validator.sanitizeAndValidate(input, {
        sanitize: true,
        validate: 'email',
      });
      expect(result).toBe('test@example.com');
    });

    it('should only sanitize when validate is not specified', () => {
      const input = '<p>Hello <script>alert("xss")</script>World</p>';
      const result = validator.sanitizeAndValidate(input, {
        sanitize: true,
      });
      expect(result).toBe('<p>Hello World</p>');
    });

    it('should only validate when sanitize is not specified', () => {
      const input = 'test@example.com';
      const result = validator.sanitizeAndValidate(input, {
        validate: 'email',
      });
      expect(result).toBe(input);
    });

    it('should throw BeliefValidationError for invalid input', () => {
      const input = '<script>alert("xss")</script>invalid-email';
      expect(() => validator.sanitizeAndValidate(input, {
        sanitize: true,
        validate: 'email',
      })).toThrow(BeliefValidationError);
    });
  });
}); 