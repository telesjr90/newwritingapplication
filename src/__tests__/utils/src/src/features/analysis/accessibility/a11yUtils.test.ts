import {
  getAriaLabel,
  getChartAriaLabel,
  getKeyboardInstructions,
  getMetricDescription,
  getSortDescription,
} from '../../accessibility/a11yUtils';
import { MetricThresholds } from '../../metrics/calculationUtils';

describe('a11yUtils', () => {
  describe('getAriaLabel', () => {
    it('should generate basic aria label', () => {
      const label = getAriaLabel('Complexity', 75, '75%');
      expect(label).toBe('Complexity: 75%');
    });

    it('should include trend information when provided', () => {
      const trend = { direction: 'up' as const, percentage: 10 };
      const label = getAriaLabel('Complexity', 75, '75%', trend);
      expect(label).toBe('Complexity: 75%, up by 10.0% from previous value');
    });

    it('should handle stable trend', () => {
      const trend = { direction: 'stable' as const, percentage: 0 };
      const label = getAriaLabel('Complexity', 75, '75%', trend);
      expect(label).toBe('Complexity: 75%, unchanged from previous value');
    });
  });

  describe('getMetricDescription', () => {
    const thresholds: MetricThresholds = {
      low: 30,
      medium: 70,
      high: 100,
    };

    const descriptions = {
      low: 'Low complexity',
      medium: 'Medium complexity',
      high: 'High complexity',
    };

    it('should return correct description based on value', () => {
      expect(getMetricDescription(20, thresholds, descriptions)).toBe(
        'Low complexity'
      );
      expect(getMetricDescription(50, thresholds, descriptions)).toBe(
        'Medium complexity'
      );
      expect(getMetricDescription(80, thresholds, descriptions)).toBe(
        'High complexity'
      );
    });

    it('should handle boundary values', () => {
      expect(getMetricDescription(30, thresholds, descriptions)).toBe(
        'Medium complexity'
      );
      expect(getMetricDescription(70, thresholds, descriptions)).toBe(
        'High complexity'
      );
    });
  });

  describe('getSortDescription', () => {
    it('should describe ascending sort', () => {
      expect(getSortDescription('complexity', 'asc')).toBe(
        'Sorted by complexity in ascending order'
      );
    });

    it('should describe descending sort', () => {
      expect(getSortDescription('name', 'desc')).toBe(
        'Sorted by name in descending order'
      );
    });

    it('should handle no sort', () => {
      expect(getSortDescription(null, null)).toBe('Not sorted');
      expect(getSortDescription('name', null)).toBe('Not sorted');
      expect(getSortDescription(null, 'asc')).toBe('Not sorted');
    });
  });

  describe('getChartAriaLabel', () => {
    it('should generate chart description', () => {
      const label = getChartAriaLabel('Bar', 10, { min: 0, max: 100 });
      expect(label).toBe(
        'Bar chart with 10 data points, ranging from 0 to 100'
      );
    });

    it('should handle different chart types', () => {
      const label = getChartAriaLabel('Line', 5, { min: -10, max: 10 });
      expect(label).toBe(
        'Line chart with 5 data points, ranging from -10 to 10'
      );
    });
  });

  describe('getKeyboardInstructions', () => {
    it('should return chart instructions', () => {
      expect(getKeyboardInstructions('chart')).toBe(
        'Use arrow keys to navigate between data points. Press Enter to select a point.'
      );
    });

    it('should return list instructions', () => {
      expect(getKeyboardInstructions('list')).toBe(
        'Use up and down arrow keys to navigate list items. Press Enter to select an item.'
      );
    });

    it('should return table instructions', () => {
      expect(getKeyboardInstructions('table')).toBe(
        'Use arrow keys to navigate cells. Press Enter to interact with a cell.'
      );
    });

    it('should handle unknown interaction type', () => {
      expect(getKeyboardInstructions('unknown' as any)).toBe('');
    });
  });
});
