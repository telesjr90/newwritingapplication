import { Step, UserInteraction } from '../../types/navigation';

export interface PerformanceMetrics {
  validationTime: number;
  memoryUsage: number;
  patternComplexity: number;
  interactionDensity: number;
  resourceUtilization: {
    cpu: number;
    memory: number;
  };
}

export interface PerformanceThresholds {
  validationTime: number;
  memoryUsage: number;
  patternComplexity: number;
  interactionDensity: number;
  resourceUtilization: {
    cpu: number;
    memory: number;
  };
}

export interface PerformanceResult {
  metrics: PerformanceMetrics;
  thresholds: PerformanceThresholds;
  violations: PerformanceViolation[];
  recommendations: PerformanceRecommendation[];
}

export interface PerformanceViolation {
  type: string;
  metric: string;
  threshold: number;
  actual: number;
  impact: 'high' | 'medium' | 'low';
}

export interface PerformanceRecommendation {
  type: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  estimatedImpact: {
    metric: string;
    improvement: number;
  };
}

export class PatternPerformance {
  private readonly defaultThresholds: PerformanceThresholds = {
    validationTime: 1000, // 1 second
    memoryUsage: 50 * 1024 * 1024, // 50MB
    patternComplexity: 100,
    interactionDensity: 10,
    resourceUtilization: {
      cpu: 80, // 80%
      memory: 80, // 80%
    },
  };

  /**
   * Measures performance metrics for a pattern
   */
  async measurePerformance(
    steps: Step[],
    interactions: UserInteraction[],
    customThresholds?: Partial<PerformanceThresholds>
  ): Promise<PerformanceResult> {
    const startTime = performance.now();
    const startMemory = process.memoryUsage().heapUsed;

    // Calculate pattern complexity
    const patternComplexity = this.calculatePatternComplexity(steps);

    // Calculate interaction density
    const interactionDensity = this.calculateInteractionDensity(interactions);

    // Measure resource utilization
    const resourceUtilization = await this.measureResourceUtilization();

    const endTime = performance.now();
    const endMemory = process.memoryUsage().heapUsed;

    const metrics: PerformanceMetrics = {
      validationTime: endTime - startTime,
      memoryUsage: endMemory - startMemory,
      patternComplexity,
      interactionDensity,
      resourceUtilization,
    };

    const thresholds = {
      ...this.defaultThresholds,
      ...customThresholds,
    };

    const violations = this.checkThresholds(metrics, thresholds);
    const recommendations = this.generateRecommendations(metrics, violations);

    return {
      metrics,
      thresholds,
      violations,
      recommendations,
    };
  }

  /**
   * Calculates pattern complexity based on step relationships
   */
  private calculatePatternComplexity(steps: Step[]): number {
    let complexity = 0;

    // Factor 1: Number of steps
    complexity += steps.length;

    // Factor 2: Prerequisite complexity
    const prerequisiteComplexity = steps.reduce((sum, step) => {
      return sum + (step.prerequisites?.length || 0);
    }, 0);
    complexity += prerequisiteComplexity * 2;

    // Factor 3: Branching complexity
    const branchingComplexity = steps.reduce((sum, step) => {
      return sum + (step.nextSteps?.length || 0);
    }, 0);
    complexity += branchingComplexity * 3;

    // Factor 4: Dependency depth
    const maxDepth = this.calculateMaxDependencyDepth(steps);
    complexity += maxDepth * 5;

    return complexity;
  }

  /**
   * Calculates interaction density based on interaction patterns
   */
  private calculateInteractionDensity(interactions: UserInteraction[]): number {
    if (interactions.length === 0) return 0;

    // Group interactions by timestamp
    const timeGroups = new Map<number, UserInteraction[]>();
    interactions.forEach(interaction => {
      const group = timeGroups.get(interaction.timestamp) || [];
      group.push(interaction);
      timeGroups.set(interaction.timestamp, group);
    });

    // Calculate average group size
    const totalGroups = timeGroups.size;
    const totalInteractions = interactions.length;
    const averageGroupSize = totalInteractions / totalGroups;

    // Calculate concurrent interaction ratio
    const concurrentInteractions = interactions.filter(i => i.concurrent).length;
    const concurrentRatio = concurrentInteractions / totalInteractions;

    // Calculate time window density
    const timestamps = Array.from(timeGroups.keys());
    const timeSpan = Math.max(...timestamps) - Math.min(...timestamps);
    const timeWindowDensity = timeSpan > 0 ? totalInteractions / timeSpan : totalInteractions;

    return (averageGroupSize * 2 + concurrentRatio * 3 + timeWindowDensity * 5) / 3;
  }

  /**
   * Measures current resource utilization
   */
  private async measureResourceUtilization(): Promise<{ cpu: number; memory: number }> {
    const memoryUsage = process.memoryUsage();
    const totalMemory = memoryUsage.heapTotal;
    const usedMemory = memoryUsage.heapUsed;
    const memoryUtilization = (usedMemory / totalMemory) * 100;

    // Note: CPU usage calculation is simplified for demonstration
    // In a real implementation, you would use a more accurate method
    const cpuUtilization = 50; // Placeholder value

    return {
      cpu: cpuUtilization,
      memory: memoryUtilization,
    };
  }

  /**
   * Checks if performance metrics exceed thresholds
   */
  private checkThresholds(
    metrics: PerformanceMetrics,
    thresholds: PerformanceThresholds
  ): PerformanceViolation[] {
    const violations: PerformanceViolation[] = [];

    if (metrics.validationTime > thresholds.validationTime) {
      violations.push({
        type: 'validation_time_exceeded',
        metric: 'validationTime',
        threshold: thresholds.validationTime,
        actual: metrics.validationTime,
        impact: 'high',
      });
    }

    if (metrics.memoryUsage > thresholds.memoryUsage) {
      violations.push({
        type: 'memory_usage_exceeded',
        metric: 'memoryUsage',
        threshold: thresholds.memoryUsage,
        actual: metrics.memoryUsage,
        impact: 'high',
      });
    }

    if (metrics.patternComplexity > thresholds.patternComplexity) {
      violations.push({
        type: 'pattern_complexity_exceeded',
        metric: 'patternComplexity',
        threshold: thresholds.patternComplexity,
        actual: metrics.patternComplexity,
        impact: 'medium',
      });
    }

    if (metrics.interactionDensity > thresholds.interactionDensity) {
      violations.push({
        type: 'interaction_density_exceeded',
        metric: 'interactionDensity',
        threshold: thresholds.interactionDensity,
        actual: metrics.interactionDensity,
        impact: 'medium',
      });
    }

    if (metrics.resourceUtilization.cpu > thresholds.resourceUtilization.cpu) {
      violations.push({
        type: 'cpu_utilization_exceeded',
        metric: 'resourceUtilization.cpu',
        threshold: thresholds.resourceUtilization.cpu,
        actual: metrics.resourceUtilization.cpu,
        impact: 'high',
      });
    }

    if (metrics.resourceUtilization.memory > thresholds.resourceUtilization.memory) {
      violations.push({
        type: 'memory_utilization_exceeded',
        metric: 'resourceUtilization.memory',
        threshold: thresholds.resourceUtilization.memory,
        actual: metrics.resourceUtilization.memory,
        impact: 'high',
      });
    }

    return violations;
  }

  /**
   * Generates performance optimization recommendations
   */
  private generateRecommendations(
    metrics: PerformanceMetrics,
    violations: PerformanceViolation[]
  ): PerformanceRecommendation[] {
    const recommendations: PerformanceRecommendation[] = [];

    // Pattern complexity recommendations
    if (metrics.patternComplexity > this.defaultThresholds.patternComplexity * 0.8) {
      recommendations.push({
        type: 'pattern_optimization',
        description: 'Consider simplifying step dependencies to reduce pattern complexity',
        priority: 'medium',
        estimatedImpact: {
          metric: 'patternComplexity',
          improvement: 30,
        },
      });
    }

    // Interaction density recommendations
    if (metrics.interactionDensity > this.defaultThresholds.interactionDensity * 0.8) {
      recommendations.push({
        type: 'interaction_optimization',
        description: 'Consider distributing interactions across a larger time window',
        priority: 'medium',
        estimatedImpact: {
          metric: 'interactionDensity',
          improvement: 40,
        },
      });
    }

    // Resource utilization recommendations
    const highResourceViolations = violations.filter(v =>
      v.type.includes('utilization') && v.impact === 'high'
    );

    if (highResourceViolations.length > 0) {
      recommendations.push({
        type: 'resource_optimization',
        description: 'Implement resource pooling and caching to reduce resource utilization',
        priority: 'high',
        estimatedImpact: {
          metric: 'resourceUtilization',
          improvement: 50,
        },
      });
    }

    return recommendations;
  }

  /**
   * Calculates maximum dependency depth in step sequence
   */
  private calculateMaxDependencyDepth(steps: Step[]): number {
    const visited = new Set<string>();
    const memo = new Map<string, number>();

    const dfs = (stepId: string): number => {
      if (memo.has(stepId)) {
        return memo.get(stepId)!;
      }

      if (visited.has(stepId)) {
        return 0;
      }

      visited.add(stepId);
      const step = steps.find(s => s.id === stepId);
      if (!step) return 0;

      const prerequisites = step.prerequisites || [];
      const maxPrereqDepth = prerequisites.length > 0
        ? Math.max(...prerequisites.map(dfs))
        : 0;

      const depth = maxPrereqDepth + 1;
      memo.set(stepId, depth);
      return depth;
    };

    return Math.max(...steps.map(step => dfs(step.id)));
  }
} 