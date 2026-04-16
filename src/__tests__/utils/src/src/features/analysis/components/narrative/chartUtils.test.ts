import { PlotPoint } from '../../../../types/narrative';
import {
  calculateChartDimensions,
  findPlotPointByChapter,
  formatPlotPointType,
  formatSignificance,
  getAdjacentPlotPoint,
  getPlotPointColor,
  isValidPlotPoint,
  transformPlotPoints,
} from '../chartUtils';

describe('Chart Utilities', () => {
  const mockPlotPoints: PlotPoint[] = [
    {
      id: 'pp1',
      chapter: 2,
      type: 'rising_action',
      description: 'Second event',
      significance: 0.7,
      characters: ['Character A'],
      themes: ['Theme 1'],
    },
    {
      id: 'pp2',
      chapter: 1,
      type: 'setup',
      description: 'First event',
      significance: 0.5,
      characters: ['Character B'],
      themes: ['Theme 2'],
    },
    {
      id: 'pp3',
      chapter: 3,
      type: 'climax',
      description: 'Third event',
      significance: 0.9,
      characters: ['Character A', 'Character B'],
      themes: ['Theme 1', 'Theme 2'],
    },
  ];

  describe('transformPlotPoints', () => {
    it('transforms and sorts plot points by chapter', () => {
      const result = transformPlotPoints(mockPlotPoints);

      expect(result).toHaveLength(3);
      expect(result[0].chapter).toBe(1);
      expect(result[1].chapter).toBe(2);
      expect(result[2].chapter).toBe(3);
    });

    it('includes all required chart point properties', () => {
      const result = transformPlotPoints(mockPlotPoints);
      const firstPoint = result[0];

      expect(firstPoint).toHaveProperty('chapter');
      expect(firstPoint).toHaveProperty('significance');
      expect(firstPoint).toHaveProperty('type');
      expect(firstPoint).toHaveProperty('description');
    });
  });

  describe('formatPlotPointType', () => {
    it('formats snake case type to title case', () => {
      expect(formatPlotPointType('rising_action')).toBe('Rising Action');
      expect(formatPlotPointType('setup')).toBe('Setup');
      expect(formatPlotPointType('inciting_incident')).toBe(
        'Inciting Incident'
      );
    });

    it('handles single word types', () => {
      expect(formatPlotPointType('climax')).toBe('Climax');
    });
  });

  describe('formatSignificance', () => {
    it('converts decimal to percentage string', () => {
      expect(formatSignificance(0.75)).toBe('75%');
      expect(formatSignificance(1)).toBe('100%');
      expect(formatSignificance(0)).toBe('0%');
    });

    it('rounds to nearest integer', () => {
      expect(formatSignificance(0.756)).toBe('76%');
      expect(formatSignificance(0.123)).toBe('12%');
    });
  });

  describe('findPlotPointByChapter', () => {
    it('finds plot point for existing chapter', () => {
      const result = findPlotPointByChapter(mockPlotPoints, 2);
      expect(result).toBeDefined();
      expect(result?.description).toBe('Second event');
    });

    it('returns undefined for non-existent chapter', () => {
      const result = findPlotPointByChapter(mockPlotPoints, 99);
      expect(result).toBeUndefined();
    });
  });

  describe('getAdjacentPlotPoint', () => {
    it('gets next plot point', () => {
      const result = getAdjacentPlotPoint(mockPlotPoints, 1, 'next');
      expect(result?.chapter).toBe(2);
    });

    it('gets previous plot point', () => {
      const result = getAdjacentPlotPoint(mockPlotPoints, 2, 'prev');
      expect(result?.chapter).toBe(1);
    });

    it('returns undefined at start/end of list', () => {
      expect(getAdjacentPlotPoint(mockPlotPoints, 1, 'prev')).toBeUndefined();
      expect(getAdjacentPlotPoint(mockPlotPoints, 3, 'next')).toBeUndefined();
    });

    it('returns undefined for non-existent chapter', () => {
      expect(getAdjacentPlotPoint(mockPlotPoints, 99, 'next')).toBeUndefined();
    });
  });

  describe('isValidPlotPoint', () => {
    it('returns true for valid plot point', () => {
      expect(isValidPlotPoint(mockPlotPoints[0])).toBe(true);
    });

    it('returns false for invalid plot points', () => {
      const invalidPoints = [
        { ...mockPlotPoints[0], chapter: undefined } as unknown as PlotPoint,
        { ...mockPlotPoints[0], significance: null } as unknown as PlotPoint,
        { ...mockPlotPoints[0], description: null } as unknown as PlotPoint,
        { ...mockPlotPoints[0], characters: null } as unknown as PlotPoint,
        { ...mockPlotPoints[0], themes: undefined } as unknown as PlotPoint,
      ];

      invalidPoints.forEach(point => {
        expect(isValidPlotPoint(point)).toBe(false);
      });
    });
  });

  describe('getPlotPointColor', () => {
    it('returns correct color for known types', () => {
      expect(getPlotPointColor('setup')).toBe('#8884d8');
      expect(getPlotPointColor('climax')).toBe('#ff7300');
      expect(getPlotPointColor('resolution')).toBe('#00C49F');
    });

    it('returns default color for unknown type', () => {
      expect(getPlotPointColor('unknown_type')).toBe('#8884d8');
    });
  });

  describe('calculateChartDimensions', () => {
    it('calculates dimensions within constraints', () => {
      const { barWidth, margins } = calculateChartDimensions(800, 10);

      expect(barWidth).toBeGreaterThanOrEqual(30); // minBarWidth
      expect(barWidth).toBeLessThanOrEqual(60); // maxBarWidth
      expect(margins).toHaveProperty('left', 60);
      expect(margins).toHaveProperty('right', 20);
      expect(margins).toHaveProperty('top', 20);
      expect(margins).toHaveProperty('bottom', 40);
    });

    it('respects minimum bar width', () => {
      const { barWidth } = calculateChartDimensions(300, 20);
      expect(barWidth).toBe(30); // minBarWidth
    });

    it('respects maximum bar width', () => {
      const { barWidth } = calculateChartDimensions(1200, 5);
      expect(barWidth).toBe(60); // maxBarWidth
    });
  });
});
