export interface Impact {
  id: string;
  name: string;
  description: string;
  category: string;
  magnitude: number;
  confidence: number;
  effects: ImpactEffect[];
  timeframe: {
    start: Date;
    end?: Date;
    duration?: number;
  };
  status: 'potential' | 'active' | 'resolved' | 'mitigated';
}

export interface ImpactEffect {
  id: string;
  description: string;
  type: 'direct' | 'indirect' | 'cumulative';
  severity: number;
  likelihood: number;
  scope: string[];
  indicators: ImpactIndicator[];
}

export interface ImpactIndicator {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  threshold?: {
    min?: number;
    max?: number;
    target?: number;
  };
}

export interface ImpactConnection {
  sourceId: string;
  targetId: string;
  type: 'causes' | 'influences' | 'mitigates' | 'amplifies';
  strength: number;
  description?: string;
}

export interface ImpactMetric {
  id: string;
  name: string;
  category: string;
  value: number;
  baseline?: number;
  target?: number;
  trend: 'improving' | 'deteriorating' | 'stable';
  confidence: number;
  lastUpdated: Date;
}

export interface ImpactTimelineEvent {
  id: string;
  impactId: string;
  date: Date;
  type: 'onset' | 'peak' | 'milestone' | 'mitigation' | 'resolution';
  description: string;
  magnitude: number;
  indicators: Array<{
    id: string;
    value: number;
    change: number;
  }>;
}

export interface ImpactAnalysis {
  impacts: Impact[];
  connections: ImpactConnection[];
  metrics: ImpactMetric[];
  timeline: ImpactTimelineEvent[];
  metadata: {
    timestamp: number;
    confidence: number;
    coverage: {
      categories: string[];
      timeframe: {
        start: Date;
        end: Date;
      };
    };
    summary: {
      totalImpacts: number;
      criticalImpacts: number;
      mitigatedImpacts: number;
      averageConfidence: number;
    };
  };
}

// Helper types for filtering and analysis
export type ImpactCategory = string;
export type ImpactTimeframe = 'short-term' | 'medium-term' | 'long-term';
export type ImpactSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface ImpactFilter {
  categories?: ImpactCategory[];
  timeframe?: ImpactTimeframe;
  severity?: ImpactSeverity;
  status?: Impact['status'];
  minConfidence?: number;
  minMagnitude?: number;
}

export interface ImpactSort {
  field: keyof Impact | 'effectCount' | 'averageSeverity';
  direction: 'asc' | 'desc';
}

// Types for impact analysis functions
export interface ImpactAnalysisOptions {
  filters?: ImpactFilter;
  sort?: ImpactSort;
  groupBy?: keyof Impact;
  includeMetrics?: boolean;
  includeTimeline?: boolean;
  timeframeStart?: Date;
  timeframeEnd?: Date;
}

export interface ImpactTrend {
  category: string;
  values: Array<{
    date: Date;
    value: number;
    confidence: number;
  }>;
  trend: 'increasing' | 'decreasing' | 'stable';
  seasonality?: {
    pattern: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
    strength: number;
  };
}

export interface ImpactReport {
  summary: {
    totalImpacts: number;
    byCategory: Record<string, number>;
    byStatus: Record<Impact['status'], number>;
    bySeverity: Record<ImpactSeverity, number>;
  };
  trends: ImpactTrend[];
  recommendations: Array<{
    id: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    relatedImpacts: string[];
    expectedBenefits: string[];
    effort: 'low' | 'medium' | 'high';
  }>;
  risks: Array<{
    id: string;
    description: string;
    likelihood: number;
    severity: number;
    mitigationStrategies: string[];
  }>;
} 