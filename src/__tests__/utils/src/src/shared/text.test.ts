import { capitalize, createTestId, sanitizeText, truncate } from '../text';

describe('Text Utilities', () => {
  describe('createTestId', () => {
    it('should join parts with hyphens', () => {
      expect(createTestId('button', 'submit')).toBe('button-submit');
      expect(createTestId('form', 'input', 'email')).toBe('form-input-email');
    });

    it('should handle empty parts', () => {
      expect(createTestId()).toBe('');
      expect(createTestId('')).toBe('');
    });
  });

  describe('capitalize', () => {
    it('should capitalize first letter and lowercase rest', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('WORLD')).toBe('World');
      expect(capitalize('tEsT')).toBe('Test');
    });

    it('should handle empty strings', () => {
      expect(capitalize('')).toBe('');
      expect(capitalize(null as any)).toBe(null);
      expect(capitalize(undefined as any)).toBe(undefined);
    });
  });

  describe('truncate', () => {
    it('should truncate text to specified length with ellipsis', () => {
      expect(truncate('Hello World', 5)).toBe('Hello...');
      expect(truncate('Testing', 10)).toBe('Testing');
    });

    it('should handle empty strings', () => {
      expect(truncate('', 5)).toBe('');
      expect(truncate(null as any, 5)).toBe(null);
    });
  });

  describe('sanitizeText', () => {
    it('should remove special characters', () => {
      expect(sanitizeText('Hello@World!')).toBe('HelloWorld');
      expect(sanitizeText('Test#123')).toBe('Test123');
    });

    it('should preserve spaces', () => {
      expect(sanitizeText('Hello World')).toBe('Hello World');
    });

    it('should handle empty strings', () => {
      expect(sanitizeText('')).toBe('');
    });
  });
});
