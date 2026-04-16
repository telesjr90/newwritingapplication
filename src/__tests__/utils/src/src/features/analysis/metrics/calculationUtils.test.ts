import {
  calculateComplexityScore,
  calculatePercentile,
  calculateTrend,
  getMetricLevel,
  normalizeValue,
  type MetricRange,
  type MetricThresholds,
} from '../../metrics/calculationUtils';

describe('calculationUtils', () => {
  describe('normalizeValue', () => {
    const range: MetricRange = { min: 0, max: 100 };

    it('should normalize values correctly', () => {
      expect(normalizeValue(0, range)).toBe(0);
      expect(normalizeValue(50, range)).toBe(0.5);
      expect(normalizeValue(100, range)).toBe(1);
    });

    it('should handle negative ranges', () => {
      const negativeRange: MetricRange = { min: -100, max: 100 };
      expect(normalizeValue(0, negativeRange)).toBe(0.5);
      expect(normalizeValue(-50, negativeRange)).toBe(0.25);
    });
  });

  describe('calculatePercentile', () => {
    const dataset = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    it('should calculate percentiles correctly', () => {
      expect(calculatePercentile(1, dataset)).toBe(0);
      expect(calculatePercentile(5, dataset)).toBe(0.4);
      expect(calculatePercentile(10, dataset)).toBe(0.9);
    });

    it('should handle values outside the dataset range', () => {
      expect(calculatePercentile(0, dataset)).toBe(0);
      expect(calculatePercentile(11, dataset)).toBe(1);
    });
  });

  describe('getMetricLevel', () => {
    const thresholds: MetricThresholds = {
      low: 30,
      medium: 70,
      high: 100,
    };

    it('should return correct metric levels', () => {
      expect(getMetricLevel(20, thresholds)).toBe('low');
      expect(getMetricLevel(50, thresholds)).toBe('medium');
      expect(getMetricLevel(80, thresholds)).toBe('high');
    });

    it('should handle boundary values', () => {
      expect(getMetricLevel(30, thresholds)).toBe('medium');
      expect(getMetricLevel(70, thresholds)).toBe('high');
    });
  });

  describe('calculateComplexityScore', () => {
    const metrics = {
      cognitive: 80,
      cyclomatic: 60,
      halstead: 40,
    };

    const weights = {
      cognitive: 2,
      cyclomatic: 1,
      halstead: 1,
    };

    it('should calculate weighted complexity score', () => {
      const expected = (80 * 2 + 60 * 1 + 40 * 1) / 4; // weightSum = 4
      expect(calculateComplexityScore(metrics, weights)).toBe(expected);
    });

    it('should handle missing weights', () => {
      const partialWeights = { cognitive: 2 };
      const expected = (80 * 2) / 2; // only cognitive weight counts
      expect(calculateComplexityScore(metrics, partialWeights)).toBe(expected);
    });
  });

  describe('calculateTrend', () => {
    it('should calculate upward trends', () => {
      const result = calculateTrend(110, 100);
      expect(result.direction).toBe('up');
      expect(result.percentage).toBe(10);
    });

    it('should calculate downward trends', () => {
      const result = calculateTrend(90, 100);
      expect(result.direction).toBe('down');
      expect(result.percentage).toBe(10);
    });

    it('should handle stable values', () => {
      const result = calculateTrend(100, 100);
      expect(result.direction).toBe('stable');
      expect(result.percentage).toBe(0);
    });
  });
});
