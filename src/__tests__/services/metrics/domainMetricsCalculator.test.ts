import { DomainMetricsCalculator } from '../../../services/metrics/domainMetricsCalculator';
import { DomainNode, DomainRelationship } from '../../../types/domain';
import { monitoring } from '../../../services/monitoring';

jest.mock('../../../services/monitoring');

describe('DomainMetricsCalculator', () => {
  const calculator = DomainMetricsCalculator.getInstance();

  const mockDomain: DomainNode = {
    id: 'domain1',
    name: 'Test Domain',
    type: 'core',
    attributes: {
      stability: 0.8,
      complexity: 0.5,
      cohesion: 0.7,
      semanticCohesion: 0.6,
      cognitiveComplexity: 5,
      halsteadComplexity: 15,
      linesOfCode: 500,
      testCoverage: 0.85,
      changeFrequency: 0.3,
      growthRate: 0.1,
      abstractness: 0.4
    },
    metrics: {
      coupling: 0.3,
      cohesion: 0.8,
      maintainability: 0.7
    },
    metadata: {
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T00:00:00Z'
    }
  };

  const mockRelationships: DomainRelationship[] = [
    { sourceId: 'domain1', targetId: 'domain2', type: 'dependency', strength: 0.8 },
    { sourceId: 'domain3', targetId: 'domain1', type: 'dependency', strength: 0.6 },
    { sourceId: 'domain1', targetId: 'domain4', type: 'dependency', strength: 0.7 }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateMetrics', () => {
    it('calculates all metrics correctly', async () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);

      expect(metrics).toEqual(expect.objectContaining({
        stability: expect.any(Object),
        coupling: expect.any(Object),
        cohesion: expect.any(Object),
        complexity: expect.any(Object),
        quality: expect.any(Object),
        evolution: expect.any(Object)
      }));

      expect(monitoring.logEvent).toHaveBeenCalledWith(
        'metrics_calculation_complete',
        expect.any(Object)
      );
    });

    it('handles errors gracefully', async () => {
      const invalidDomain = { id: 'invalid' } as any;

      expect(() => calculator.calculateMetrics(invalidDomain, [], [])).toThrow();

      expect(monitoring.logEvent).toHaveBeenCalledWith(
        'metrics_calculation_error',
        expect.any(Object)
      );
    });
  });

  describe('stability metrics', () => {
    it('calculates stability metrics correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);

      expect(metrics.stability).toEqual({
        overall: expect.any(Number),
        trend: expect.any(Number),
        components: expect.any(Object)
      });

      expect(metrics.stability.overall).toBeGreaterThanOrEqual(0);
      expect(metrics.stability.overall).toBeLessThanOrEqual(1);
    });
  });

  describe('coupling metrics', () => {
    it('calculates coupling metrics correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);

      expect(metrics.coupling).toEqual({
        afferent: 1, // One incoming dependency
        efferent: 2, // Two outgoing dependencies
        instability: expect.any(Number),
        abstractness: expect.any(Number),
        distance: expect.any(Number)
      });
    });
  });

  describe('cohesion metrics', () => {
    it('calculates cohesion metrics correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);

      expect(metrics.cohesion).toEqual({
        conceptual: expect.any(Number),
        structural: expect.any(Number),
        semantic: expect.any(Number),
        overall: expect.any(Number)
      });

      expect(metrics.cohesion.overall).toBeGreaterThanOrEqual(0);
      expect(metrics.cohesion.overall).toBeLessThanOrEqual(1);
    });
  });

  describe('evolution metrics', () => {
    it('calculates evolution metrics correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);

      expect(metrics.evolution).toEqual({
        changeFrequency: expect.any(Number),
        growthRate: expect.any(Number),
        ageInDays: expect.any(Number),
        lastModified: expect.any(String)
      });

      expect(new Date(metrics.evolution.lastModified)).toBeInstanceOf(Date);
    });
  });

  describe('complexity metrics', () => {
    it('calculates complexity metrics correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);

      expect(metrics.complexity).toEqual({
        cyclomatic: expect.any(Number),
        cognitive: expect.any(Number),
        halstead: expect.any(Number),
        maintainability: expect.any(Number)
      });

      expect(metrics.complexity.maintainability).toBeGreaterThanOrEqual(0);
      expect(metrics.complexity.maintainability).toBeLessThanOrEqual(1);
    });

    it('calculates maintainability index correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);
      const { maintainability } = metrics.complexity;

      // Maintainability index should be normalized between 0 and 1
      expect(maintainability).toBeGreaterThanOrEqual(0);
      expect(maintainability).toBeLessThanOrEqual(1);
    });
  });

  describe('quality metrics', () => {
    it('calculates quality metrics correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);

      expect(metrics.quality).toEqual({
        reliability: expect.any(Number),
        maintainability: expect.any(Number),
        testability: expect.any(Number),
        reusability: expect.any(Number)
      });

      // All quality metrics should be between 0 and 1
      Object.values(metrics.quality).forEach(value => {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      });
    });

    it('calculates testability based on test coverage and complexity', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);
      const { testability } = metrics.quality;

      expect(testability).toBeGreaterThanOrEqual(0);
      expect(testability).toBeLessThanOrEqual(1);
      expect(testability).toBeCloseTo(0.825, 2); // Based on test coverage of 0.85 and cognitive complexity of 5
    });
  });

  describe('relationship stability', () => {
    it('calculates relationship stability correctly', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], mockRelationships);
      const { components } = metrics.stability;

      expect(components.relationships).toBeGreaterThanOrEqual(0);
      expect(components.relationships).toBeLessThanOrEqual(1);
      expect(components.relationships).toBeCloseTo(0.7, 1); // Average of relationship strengths
    });

    it('handles domains with no relationships', () => {
      const metrics = calculator.calculateMetrics(mockDomain, [], []);
      const { components } = metrics.stability;

      expect(components.relationships).toBe(1); // Maximum stability when no dependencies
    });
  });
}); 