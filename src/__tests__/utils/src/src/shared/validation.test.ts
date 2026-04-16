import {
  isEmpty,
  isInRange,
  isValidEmail,
  isValidPassword,
} from '../validation';

describe('Validation Utilities', () => {
  describe('isEmpty', () => {
    it('should return true for empty values', () => {
      expect(isEmpty('')).toBe(true);
      expect(isEmpty('   ')).toBe(true);
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
    });

    it('should return false for non-empty values', () => {
      expect(isEmpty('test')).toBe(false);
      expect(isEmpty(' test ')).toBe(false);
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email formats', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.com')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('test')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('test@example')).toBe(false);
    });
  });

  describe('isInRange', () => {
    it('should validate numbers within range', () => {
      expect(isInRange(5, 0, 10)).toBe(true);
      expect(isInRange(0, 0, 10)).toBe(true);
      expect(isInRange(10, 0, 10)).toBe(true);
    });

    it('should reject numbers outside range', () => {
      expect(isInRange(-1, 0, 10)).toBe(false);
      expect(isInRange(11, 0, 10)).toBe(false);
    });
  });

  describe('isValidPassword', () => {
    it('should validate passwords meeting requirements', () => {
      expect(isValidPassword('Test123!')).toBe(true);
      expect(isValidPassword('Password123@')).toBe(true);
      expect(isValidPassword('Complex1#Password')).toBe(true);
    });

    it('should reject passwords missing requirements', () => {
      expect(isValidPassword('short1!')).toBe(false); // Too short
      expect(isValidPassword('NoSpecialChar1')).toBe(false); // No special char
      expect(isValidPassword('NoNumber!')).toBe(false); // No number
      expect(isValidPassword('only-special-chars')).toBe(false); // No number
    });
  });
});
