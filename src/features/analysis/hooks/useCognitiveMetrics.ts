import {
  BeliefNode,
  DomainNode,
  ProcessNode,
} from '@/features/analysis/types/domain';
import { useMemo } from 'react';

export interface CognitiveMetricsData {
  domainComplexity: number;
  processComplexity: number;
  beliefComplexity: number;
  overallComplexity: number;
  recommendations: string[];
}

export interface UseCognitiveMetricsResult {
  metrics: CognitiveMetricsData;
  formatMetric: (value: number) => string;
  getComplexityColor: (value: number) => string;
  isValidData: boolean;
}

export interface UseCognitiveMetricsProps {
  domains: DomainNode[];
  processes: ProcessNode[];
  beliefs: BeliefNode[];
}

/**
 * Hook for calculating cognitive complexity metrics
 * @param domains - Array of domain nodes to analyze
 * @param processes - Array of process nodes to analyze
 * @param beliefs - Array of belief nodes to analyze
 * @returns Calculated metrics, formatting utilities, and validation state
 */
export const useCognitiveMetrics = ({
  domains,
  processes,
  beliefs,
}: UseCognitiveMetricsProps): UseCognitiveMetricsResult => {
  // Calculate all metrics
  const metrics = useMemo(() => {
    if (!domains.length || !processes.length || !beliefs.length) {
      return {
        domainComplexity: 0,
        processComplexity: 0,
        beliefComplexity: 0,
        overallComplexity: 0,
        recommendations: [],
      };
    }

    // Calculate domain complexity
    const domainComplexity =
      domains.reduce((sum, domain) => {
        const relationshipFactor = domain.relationships.length * 0.1;
        return sum + domain.attributes.complexity * (1 + relationshipFactor);
      }, 0) / domains.length;

    // Calculate process complexity
    const processComplexity =
      processes.reduce((sum, process) => {
        const parentFactor = process.parentIds.length * 0.15;
        return sum + (1 + parentFactor);
      }, 0) / processes.length;

    // Calculate belief complexity
    const beliefComplexity =
      beliefs.reduce((sum, belief) => {
        return sum + belief.influence * (1 - belief.certainty);
      }, 0) / beliefs.length;

    // Calculate overall complexity
    const overallComplexity =
      domainComplexity * 0.4 + processComplexity * 0.3 + beliefComplexity * 0.3;

    // Generate recommendations
    const recommendations: string[] = [];

    if (domainComplexity > 0.7) {
      recommendations.push(
        'Consider breaking down complex domains into smaller, more focused units'
      );
    }
    if (processComplexity > 0.6) {
      recommendations.push(
        'Simplify process hierarchies by reducing nesting levels'
      );
    }
    if (beliefComplexity > 0.5) {
      recommendations.push(
        'Review and validate uncertain beliefs with high influence'
      );
    }

    return {
      domainComplexity,
      processComplexity,
      beliefComplexity,
      overallComplexity,
      recommendations,
    };
  }, [domains, processes, beliefs]);

  // Format metric as percentage
  const formatMetric = (value: number): string => `${Math.round(value * 100)}%`;

  // Get color based on complexity value
  const getComplexityColor = (value: number): string => {
    if (value < 0.4) {return '#28a745';}
    if (value < 0.7) {return '#ffc107';}
    return '#dc3545';
  };

  // Validate data
  const isValidData =
    domains.length > 0 && processes.length > 0 && beliefs.length > 0;

  return {
    metrics,
    formatMetric,
    getComplexityColor,
    isValidData,
  };
};
