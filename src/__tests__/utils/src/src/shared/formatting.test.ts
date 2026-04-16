import {
  formatDate,
  formatDuration,
  formatFileSize,
  formatNumber,
} from '../formatting';

describe('Formatting Utilities', () => {
  describe('formatDate', () => {
    it('should format dates correctly', () => {
      const date = new Date('2024-01-25');
      expect(formatDate(date)).toBe('January 25, 2024');
    });

    it('should handle date strings', () => {
      expect(formatDate('2024-01-25')).toBe('January 25, 2024');
    });
  });

  describe('formatNumber', () => {
    it('should format numbers with commas', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
      expect(formatNumber(1234567.89)).toBe('1,234,567.89');
    });

    it('should handle small numbers', () => {
      expect(formatNumber(0)).toBe('0');
      expect(formatNumber(123)).toBe('123');
    });
  });

  describe('formatFileSize', () => {
    it('should format file sizes with appropriate units', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
    });

    it('should handle decimal places correctly', () => {
      expect(formatFileSize(1536)).toBe('1.5 KB');
      expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1.5 MB');
    });
  });

  describe('formatDuration', () => {
    it('should format durations with appropriate units', () => {
      expect(formatDuration(1000)).toBe('1s');
      expect(formatDuration(60000)).toBe('1m');
      expect(formatDuration(3600000)).toBe('1h');
    });

    it('should combine multiple units', () => {
      expect(formatDuration(3661000)).toBe('1h 1m 1s');
      expect(formatDuration(3600000 + 60000)).toBe('1h 1m');
    });

    it('should handle zero duration', () => {
      expect(formatDuration(0)).toBe('0s');
    });

    it('should omit zero values', () => {
      expect(formatDuration(3600000 + 1000)).toBe('1h 1s');
    });
  });
});
