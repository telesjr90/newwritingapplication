import { BaseEntity } from '@/features/analytics/types/types/common';

export interface AnalyticsConfig {
  sampleRate?: number;
  batchSize?: number;
  dramaticaTracking?: {
    throughlineAnalysis: boolean;
    characterAnalysis: boolean;
    quadAnalysis: boolean;
  };
}

export interface AnalyticsEvent {
  name: string;
  category: string;
  timestamp: number;
  data?: Record<string, any>;
}

export interface DramaticaAnalyticsEvent extends AnalyticsEvent {
  dramaticaContext: {
    throughlineType?: string;
    quadrant?: string;
    archetype?: string;
    analysisType: 'structure' | 'character' | 'theme' | 'relationship';
    confidence: number;
  };
  performance: {
    analysisTime: number;
    complexityScore: number;
  };
}

export interface AnalyticsMetrics {
  sessionDuration: number;
  pageViews: number;
  interactions: number;
  dramatica?: {
    analysisCount: number;
    averageAnalysisTime: number;
    throughlineDistribution: Record<string, number>;
    characterArchetypeDistribution: Record<string, number>;
  };
}

export interface Metric extends BaseEntity {
  name: string;
  value: number;
  category: string;
  trend: 'improving' | 'stable' | 'deteriorating';
  target?: number;
  baseline?: number;
  unit?: string;
  historicalAverage?: number;
  volatility: number;
}

export interface TrendMetric extends Metric {
  currentValue: number;
  historicalValues: number[];
  prediction?: number;
  confidence?: number;
}

export interface ImpactMetric extends Metric {
  impact: number;
  severity: 'low' | 'medium' | 'high';
  affectedAreas: string[];
}

export interface PerformanceMetric extends Metric {
  duration: number;
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
  cpu?: {
    usage: number;
    cores: number;
  };
}

export interface DashboardMetric {
  label: string;
  value: number | string;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  description?: string;
  target?: number;
  unit?: string;
  icon?: React.ReactNode;
  color?: string;
}

export interface DashboardSection {
  title: string;
  metrics: DashboardMetric[];
  chart?: {
    data: any[];
    type: 'line' | 'bar' | 'pie' | 'area';
    groupBy?: 'day' | 'week' | 'month';
  };
}

export interface AnalyticsState {
  metrics: Metric[];
  events: AnalyticsEvent[];
  selectedMetrics: string[];
  timeRange: {
    start: Date;
    end: Date;
  };
  filters: {
    categories?: string[];
    trends?: string[];
    threshold?: number;
  };
}

export interface AnalyticsContextType {
  state: AnalyticsState;
  actions: {
    trackEvent: (event: AnalyticsEvent) => void;
    addMetric: (metric: Omit<Metric, keyof BaseEntity>) => void;
    updateMetric: (id: string, updates: Partial<Metric>) => void;
    deleteMetric: (id: string) => void;
    setTimeRange: (range: { start: Date; end: Date }) => void;
    setFilters: (filters: AnalyticsState['filters']) => void;
    selectMetric: (id: string) => void;
    deselectMetric: (id: string) => void;
  };
}
