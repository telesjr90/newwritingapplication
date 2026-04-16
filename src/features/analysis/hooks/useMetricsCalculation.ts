import { DomainNode } from '@/features/analysis/types/domain';
import { useMemo } from 'react';

export interface DomainMetrics {
  coupling: number;
  complexity: number;
  coverage: number;
}

export interface UseMetricsCalculationResult {
  averageMetrics: DomainMetrics;
  selectedDomainMetrics: DomainMetrics | null;
  formatMetric: (value: number) => string;
  getMetricColor: (value: number, type: keyof DomainMetrics) => string;
  isValidData: boolean;
}

export interface UseMetricsCalculationProps {
  domains: DomainNode[];
  selectedDomainId: string | null;
}

/**
 * Hook for calculating and formatting domain metrics
 * @param domains - Array of domain nodes to analyze
 * @param selectedDomainId - ID of the currently selected domain
 * @returns Calculated metrics, formatting utilities, and validation state
 */
export const useMetricsCalculation = ({
  domains,
  selectedDomainId,
}: UseMetricsCalculationProps): UseMetricsCalculationResult => {
  // Calculate average metrics across all domains
  const averageMetrics = useMemo(() => {
    if (!domains.length) {
      return {
        coupling: 0,
        complexity: 0,
        coverage: 0,
      };
    }

    return domains.reduce(
      (acc, domain) => ({
        coupling: acc.coupling + domain.metrics.coupling / domains.length,
        complexity: acc.complexity + domain.metrics.complexity / domains.length,
        coverage: acc.coverage + domain.metrics.coverage / domains.length,
      }),
      { coupling: 0, complexity: 0, coverage: 0 }
    );
  }, [domains]);

  // Get metrics for selected domain
  const selectedDomainMetrics = useMemo(() => {
    const selectedDomain = domains.find(d => d.id === selectedDomainId);
    return selectedDomain?.metrics || null;
  }, [domains, selectedDomainId]);

  // Format metric as percentage
  const formatMetric = (value: number): string => `${Math.round(value * 100)}%`;

  // Get color based on metric type and value
  const getMetricColor = (value: number, type: keyof DomainMetrics): string => {
    const threshold = type === 'coverage' ? 0.7 : 0.5;
    const isGood = type === 'coverage' ? value > threshold : value < threshold;
    return isGood ? '#28a745' : '#dc3545';
  };

  // Validate data
  const isValidData = domains.length > 0;

  return {
    averageMetrics,
    selectedDomainMetrics,
    formatMetric,
    getMetricColor,
    isValidData,
  };
};
