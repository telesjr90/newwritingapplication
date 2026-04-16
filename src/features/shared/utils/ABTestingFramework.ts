import { EventEmitter } from 'events';

export interface Experiment {
  id: string;
  name: string;
  description: string;
  variants: Variant[];
  status: 'draft' | 'active' | 'paused' | 'completed';
  startDate?: Date;
  endDate?: Date;
  targetAudience?: {
    userTypes?: string[];
    userProperties?: Record<string, any>;
    percentage?: number;
  };
  metrics: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Variant {
  id: string;
  name: string;
  description: string;
  configuration: Record<string, any>;
  trafficAllocation: number; // Percentage of traffic (0-100)
}

export interface ExperimentResult {
  experimentId: string;
  variantId: string;
  userId: string;
  metrics: Record<string, number>;
  timestamp: Date;
}

export interface ExperimentAnalytics {
  experimentId: string;
  totalParticipants: number;
  variantResults: Record<string, {
    participants: number;
    metrics: Record<string, {
      total: number;
      average: number;
      standardDeviation: number;
    }>;
    conversionRate: number;
  }>;
  winner?: {
    variantId: string;
    improvement: number;
    confidenceLevel: number;
  };
}

export class ABTestingFramework extends EventEmitter {
  private static instance: ABTestingFramework;
  private experiments: Map<string, Experiment> = new Map();
  private results: Map<string, ExperimentResult[]> = new Map();
  private userAssignments: Map<string, Record<string, string>> = new Map(); // userId -> {experimentId: variantId}

  private constructor() {
    super();
  }

  public static getInstance(): ABTestingFramework {
    if (!ABTestingFramework.instance) {
      ABTestingFramework.instance = new ABTestingFramework();
    }
    return ABTestingFramework.instance;
  }

  public createExperiment(
    name: string,
    description: string,
    variants: Omit<Variant, 'id'>[],
    metrics: string[],
    targetAudience?: Experiment['targetAudience']
  ): Experiment {
    // Validate total traffic allocation
    const totalAllocation = variants.reduce((sum, v) => sum + v.trafficAllocation, 0);
    if (totalAllocation !== 100) {
      throw new Error('Total traffic allocation must equal 100%');
    }

    const id = `exp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const experiment: Experiment = {
      id,
      name,
      description,
      variants: variants.map(v => ({
        ...v,
        id: `var-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      })),
      status: 'draft',
      metrics,
      targetAudience,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.experiments.set(id, experiment);
    this.results.set(id, []);
    this.emit('experimentCreated', experiment);
    return experiment;
  }

  public updateExperiment(id: string, updates: Partial<Experiment>): Experiment {
    const experiment = this.experiments.get(id);
    if (!experiment) {
      throw new Error(`Experiment with id ${id} not found`);
    }

    const updatedExperiment: Experiment = {
      ...experiment,
      ...updates,
      updatedAt: new Date()
    };

    this.experiments.set(id, updatedExperiment);
    this.emit('experimentUpdated', updatedExperiment);
    return updatedExperiment;
  }

  public startExperiment(id: string): Experiment {
    const experiment = this.experiments.get(id);
    if (!experiment) {
      throw new Error(`Experiment with id ${id} not found`);
    }

    const updatedExperiment: Experiment = {
      ...experiment,
      status: 'active',
      startDate: new Date(),
      updatedAt: new Date()
    };

    this.experiments.set(id, updatedExperiment);
    this.emit('experimentStarted', updatedExperiment);
    return updatedExperiment;
  }

  public stopExperiment(id: string): Experiment {
    const experiment = this.experiments.get(id);
    if (!experiment) {
      throw new Error(`Experiment with id ${id} not found`);
    }

    const updatedExperiment: Experiment = {
      ...experiment,
      status: 'completed',
      endDate: new Date(),
      updatedAt: new Date()
    };

    this.experiments.set(id, updatedExperiment);
    this.emit('experimentStopped', updatedExperiment);
    return updatedExperiment;
  }

  public assignUserToVariant(
    experimentId: string,
    userId: string,
    userProperties?: Record<string, any>
  ): Variant | null {
    const experiment = this.experiments.get(experimentId);
    if (!experiment || experiment.status !== 'active') {
      return null;
    }

    // Check if user is already assigned
    const userAssignments = this.userAssignments.get(userId) || {};
    if (userAssignments[experimentId]) {
      const variantId = userAssignments[experimentId];
      return experiment.variants.find(v => v.id === variantId) || null;
    }

    // Check target audience
    if (experiment.targetAudience) {
      const { userTypes, userProperties: targetProperties, percentage } = experiment.targetAudience;

      if (userTypes && userProperties?.type && !userTypes.includes(userProperties.type)) {
        return null;
      }

      if (targetProperties && userProperties) {
        const matches = Object.entries(targetProperties).every(([key, value]) => 
          userProperties[key] === value
        );
        if (!matches) {return null;}
      }

      if (percentage !== undefined) {
        const random = Math.random() * 100;
        if (random > percentage) {return null;}
      }
    }

    // Assign variant based on traffic allocation
    const random = Math.random() * 100;
    let cumulative = 0;
    const assignedVariant = experiment.variants.find(variant => {
      cumulative += variant.trafficAllocation;
      return random <= cumulative;
    });

    if (!assignedVariant) {return null;}

    // Store assignment
    this.userAssignments.set(userId, {
      ...userAssignments,
      [experimentId]: assignedVariant.id
    });

    this.emit('userAssigned', {
      experimentId,
      userId,
      variantId: assignedVariant.id
    });

    return assignedVariant;
  }

  public trackMetric(
    experimentId: string,
    userId: string,
    metrics: Record<string, number>
  ): void {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      throw new Error(`Experiment with id ${experimentId} not found`);
    }

    const userAssignments = this.userAssignments.get(userId);
    if (!userAssignments || !userAssignments[experimentId]) {
      throw new Error(`User ${userId} is not assigned to experiment ${experimentId}`);
    }

    const result: ExperimentResult = {
      experimentId,
      variantId: userAssignments[experimentId],
      userId,
      metrics,
      timestamp: new Date()
    };

    const experimentResults = this.results.get(experimentId) || [];
    experimentResults.push(result);
    this.results.set(experimentId, experimentResults);
    this.emit('metricTracked', result);
  }

  public getExperimentAnalytics(experimentId: string): ExperimentAnalytics {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      throw new Error(`Experiment with id ${experimentId} not found`);
    }

    const experimentResults = this.results.get(experimentId) || [];
    const variantResults: ExperimentAnalytics['variantResults'] = {};

    // Initialize variant results
    experiment.variants.forEach(variant => {
      variantResults[variant.id] = {
        participants: 0,
        metrics: {},
        conversionRate: 0
      };

      experiment.metrics.forEach(metric => {
        variantResults[variant.id].metrics[metric] = {
          total: 0,
          average: 0,
          standardDeviation: 0
        };
      });
    });

    // Calculate metrics for each variant
    experimentResults.forEach(result => {
      const variantStats = variantResults[result.variantId];
      variantStats.participants++;

      Object.entries(result.metrics).forEach(([metric, value]) => {
        const metricStats = variantStats.metrics[metric];
        metricStats.total += value;
        metricStats.average = metricStats.total / variantStats.participants;
      });
    });

    // Calculate standard deviation and conversion rates
    experiment.variants.forEach(variant => {
      const variantStats = variantResults[variant.id];
      const variantResults = experimentResults.filter(r => r.variantId === variant.id);

      experiment.metrics.forEach(metric => {
        const metricStats = variantStats.metrics[metric];
        const values = variantResults.map(r => r.metrics[metric] || 0);
        metricStats.standardDeviation = this.calculateStandardDeviation(values);
      });

      // Calculate conversion rate (assuming conversion is tracked as a metric)
      if (variantStats.metrics['conversion']) {
        variantStats.conversionRate = (variantStats.metrics['conversion'].total / variantStats.participants) * 100;
      }
    });

    // Determine winner (simplified version - using conversion rate)
    let winner: ExperimentAnalytics['winner'] | undefined;
    if (experiment.status === 'completed') {
      const baselineVariant = experiment.variants[0];
      const baselineStats = variantResults[baselineVariant.id];
      const baselineRate = baselineStats.conversionRate;

      experiment.variants.slice(1).forEach(variant => {
        const variantStats = variantResults[variant.id];
        const improvement = ((variantStats.conversionRate - baselineRate) / baselineRate) * 100;
        const confidenceLevel = this.calculateConfidenceLevel(
          baselineStats.participants,
          variantStats.participants,
          baselineRate,
          variantStats.conversionRate
        );

        if (improvement > 0 && confidenceLevel > 0.95) {
          if (!winner || improvement > winner.improvement) {
            winner = {
              variantId: variant.id,
              improvement,
              confidenceLevel
            };
          }
        }
      });
    }

    return {
      experimentId,
      totalParticipants: experimentResults.length,
      variantResults,
      winner
    };
  }

  private calculateStandardDeviation(values: number[]): number {
    const n = values.length;
    if (n === 0) {return 0;}

    const mean = values.reduce((sum, value) => sum + value, 0) / n;
    const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
    const variance = squaredDiffs.reduce((sum, value) => sum + value, 0) / n;
    return Math.sqrt(variance);
  }

  private calculateConfidenceLevel(
    baselineCount: number,
    variantCount: number,
    baselineRate: number,
    variantRate: number
  ): number {
    // Simplified z-test for proportions
    const p1 = baselineRate / 100;
    const p2 = variantRate / 100;
    const n1 = baselineCount;
    const n2 = variantCount;

    const p = (p1 * n1 + p2 * n2) / (n1 + n2);
    const se = Math.sqrt(p * (1 - p) * (1/n1 + 1/n2));
    const z = Math.abs((p1 - p2) / se);

    // Convert z-score to confidence level
    return 1 - 2 * (1 - this.normalCDF(z));
  }

  private normalCDF(x: number): number {
    // Approximation of the normal cumulative distribution function
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  }

  public getExperiment(id: string): Experiment | undefined {
    return this.experiments.get(id);
  }

  public getAllExperiments(): Experiment[] {
    return Array.from(this.experiments.values());
  }

  public getActiveExperiments(): Experiment[] {
    return Array.from(this.experiments.values()).filter(
      exp => exp.status === 'active'
    );
  }

  public getUserAssignments(userId: string): Record<string, string> {
    return this.userAssignments.get(userId) || {};
  }
} 