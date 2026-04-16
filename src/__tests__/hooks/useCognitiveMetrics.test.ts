import { useCognitiveMetrics } from '@/features/analysis/hooks/useCognitiveMetrics';
import type {
  BeliefNode,
  DomainNode,
  ProcessNode,
} from '@/features/analysis/types/domain';
import { renderHook } from '@testing-library/react-hooks';
import { describe, expect, it } from 'vitest';

describe('useCognitiveMetrics', () => {
  const mockDomains: DomainNode[] = [
    {
      id: '1',
      name: 'Domain 1',
      attributes: {
        complexity: 0.8,
        stability: 0.7,
      },
      relationships: [
        { targetId: '2', type: 'depends', strength: 0.8 },
        { targetId: '3', type: 'influences', strength: 0.6 },
      ],
      metrics: {
        coupling: 0.3,
        complexity: 0.5,
        coverage: 0.8,
      },
    },
  ];

  const mockProcesses: ProcessNode[] = [
    {
      id: '1',
      name: 'Process 1',
      type: 'sequential',
      parentIds: ['2', '3'],
    },
    {
      id: '2',
      name: 'Process 2',
      type: 'parallel',
      parentIds: [],
    },
  ];

  const mockBeliefs: BeliefNode[] = [
    {
      id: '1',
      name: 'Belief 1',
      type: 'core',
      certainty: 0.7,
      influence: 0.8,
    },
    {
      id: '2',
      name: 'Belief 2',
      type: 'derived',
      certainty: 0.4,
      influence: 0.9,
    },
  ];

  it('should calculate metrics correctly', () => {
    const { result } = renderHook(() =>
      useCognitiveMetrics({
        domains: mockDomains,
        processes: mockProcesses,
        beliefs: mockBeliefs,
      })
    );

    const { metrics } = result.current;

    // Domain complexity (base + relationship factor)
    // 0.8 * (1 + 2 * 0.1) = 0.96
    expect(metrics.domainComplexity).toBeCloseTo(0.96);

    // Process complexity (1 + parent factor for each)
    // ((1 + 2 * 0.15) + (1 + 0 * 0.15)) / 2 = 1.15
    expect(metrics.processComplexity).toBeCloseTo(1.15);

    // Belief complexity (influence * (1 - certainty))
    // (0.8 * 0.3 + 0.9 * 0.6) / 2 = 0.39
    expect(metrics.beliefComplexity).toBeCloseTo(0.39);

    // Overall complexity
    // 0.96 * 0.4 + 1.15 * 0.3 + 0.39 * 0.3 = 0.384 + 0.345 + 0.117 = 0.846
    expect(metrics.overallComplexity).toBeCloseTo(0.846);
  });

  it('should generate appropriate recommendations', () => {
    const { result } = renderHook(() =>
      useCognitiveMetrics({
        domains: mockDomains,
        processes: mockProcesses,
        beliefs: mockBeliefs,
      })
    );

    const { metrics } = result.current;

    // Domain complexity is high (0.96)
    expect(metrics.recommendations).toContain(
      'Consider breaking down complex domains into smaller, more focused units'
    );

    // Process complexity is high (1.15)
    expect(metrics.recommendations).toContain(
      'Simplify process hierarchies by reducing nesting levels'
    );

    // Belief complexity is low (0.39)
    expect(metrics.recommendations).not.toContain(
      'Review and validate uncertain beliefs with high influence'
    );
  });

  it('should format metrics as percentages', () => {
    const { result } = renderHook(() =>
      useCognitiveMetrics({
        domains: mockDomains,
        processes: mockProcesses,
        beliefs: mockBeliefs,
      })
    );

    expect(result.current.formatMetric(0.756)).toBe('76%');
    expect(result.current.formatMetric(0.5)).toBe('50%');
    expect(result.current.formatMetric(0.999)).toBe('100%');
  });

  it('should return correct colors based on complexity value', () => {
    const { result } = renderHook(() =>
      useCognitiveMetrics({
        domains: mockDomains,
        processes: mockProcesses,
        beliefs: mockBeliefs,
      })
    );

    expect(result.current.getComplexityColor(0.3)).toBe('#28a745'); // Good
    expect(result.current.getComplexityColor(0.5)).toBe('#ffc107'); // Warning
    expect(result.current.getComplexityColor(0.8)).toBe('#dc3545'); // Danger
  });

  it('should handle empty input arrays', () => {
    const { result } = renderHook(() =>
      useCognitiveMetrics({
        domains: [],
        processes: [],
        beliefs: [],
      })
    );

    expect(result.current.metrics).toEqual({
      domainComplexity: 0,
      processComplexity: 0,
      beliefComplexity: 0,
      overallComplexity: 0,
      recommendations: [],
    });
    expect(result.current.isValidData).toBe(false);
  });

  it('should validate data correctly', () => {
    const { result: withData } = renderHook(() =>
      useCognitiveMetrics({
        domains: mockDomains,
        processes: mockProcesses,
        beliefs: mockBeliefs,
      })
    );
    expect(withData.current.isValidData).toBe(true);

    const { result: withoutData } = renderHook(() =>
      useCognitiveMetrics({
        domains: [],
        processes: [],
        beliefs: [],
      })
    );
    expect(withoutData.current.isValidData).toBe(false);

    const { result: withPartialData } = renderHook(() =>
      useCognitiveMetrics({
        domains: mockDomains,
        processes: [],
        beliefs: mockBeliefs,
      })
    );
    expect(withPartialData.current.isValidData).toBe(false);
  });
});
