import { useMetricsCalculation } from '@/features/analysis/hooks/useMetricsCalculation';
import type { DomainNode } from '@/features/analysis/types/domain';
import { renderHook } from '@testing-library/react-hooks';
import { describe, expect, it } from 'vitest';

describe('useMetricsCalculation', () => {
  const mockDomains: DomainNode[] = [
    {
      id: '1',
      name: 'Domain 1',
      attributes: {
        complexity: 0.5,
        stability: 0.7,
      },
      relationships: [{ targetId: '2', type: 'depends', strength: 0.8 }],
      metrics: {
        coupling: 0.3,
        complexity: 0.5,
        coverage: 0.8,
      },
    },
    {
      id: '2',
      name: 'Domain 2',
      attributes: {
        complexity: 0.6,
        stability: 0.8,
      },
      relationships: [{ targetId: '1', type: 'depends', strength: 0.7 }],
      metrics: {
        coupling: 0.4,
        complexity: 0.6,
        coverage: 0.7,
      },
    },
  ];

  it('should calculate average metrics correctly', () => {
    const { result } = renderHook(() =>
      useMetricsCalculation({
        domains: mockDomains,
        selectedDomainId: null,
      })
    );

    expect(result.current.averageMetrics).toEqual({
      coupling: 0.35,
      complexity: 0.55,
      coverage: 0.75,
    });
  });

  it('should return selected domain metrics when domain is selected', () => {
    const { result } = renderHook(() =>
      useMetricsCalculation({
        domains: mockDomains,
        selectedDomainId: '1',
      })
    );

    expect(result.current.selectedDomainMetrics).toEqual({
      coupling: 0.3,
      complexity: 0.5,
      coverage: 0.8,
    });
  });

  it('should return null for selected domain metrics when no domain is selected', () => {
    const { result } = renderHook(() =>
      useMetricsCalculation({
        domains: mockDomains,
        selectedDomainId: null,
      })
    );

    expect(result.current.selectedDomainMetrics).toBeNull();
  });

  it('should format metrics as percentages', () => {
    const { result } = renderHook(() =>
      useMetricsCalculation({
        domains: mockDomains,
        selectedDomainId: null,
      })
    );

    expect(result.current.formatMetric(0.756)).toBe('76%');
    expect(result.current.formatMetric(0.5)).toBe('50%');
    expect(result.current.formatMetric(0.999)).toBe('100%');
  });

  it('should return correct colors based on metric type and value', () => {
    const { result } = renderHook(() =>
      useMetricsCalculation({
        domains: mockDomains,
        selectedDomainId: null,
      })
    );

    // Coverage (higher is better)
    expect(result.current.getMetricColor(0.8, 'coverage')).toBe('#28a745');
    expect(result.current.getMetricColor(0.6, 'coverage')).toBe('#dc3545');

    // Coupling (lower is better)
    expect(result.current.getMetricColor(0.3, 'coupling')).toBe('#28a745');
    expect(result.current.getMetricColor(0.7, 'coupling')).toBe('#dc3545');

    // Complexity (lower is better)
    expect(result.current.getMetricColor(0.4, 'complexity')).toBe('#28a745');
    expect(result.current.getMetricColor(0.8, 'complexity')).toBe('#dc3545');
  });

  it('should handle empty domains array', () => {
    const { result } = renderHook(() =>
      useMetricsCalculation({
        domains: [],
        selectedDomainId: null,
      })
    );

    expect(result.current.averageMetrics).toEqual({
      coupling: 0,
      complexity: 0,
      coverage: 0,
    });
    expect(result.current.selectedDomainMetrics).toBeNull();
    expect(result.current.isValidData).toBe(false);
  });

  it('should validate data correctly', () => {
    const { result: withData } = renderHook(() =>
      useMetricsCalculation({
        domains: mockDomains,
        selectedDomainId: null,
      })
    );
    expect(withData.current.isValidData).toBe(true);

    const { result: withoutData } = renderHook(() =>
      useMetricsCalculation({
        domains: [],
        selectedDomainId: null,
      })
    );
    expect(withoutData.current.isValidData).toBe(false);
  });
});
