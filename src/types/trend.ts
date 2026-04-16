export interface Trend {
  id: string;
  name: string;
  description: string;
  metricId: string;
  direction: 'increasing' | 'decreasing' | 'stable';
  confidence: number;
  dataPoints: TrendDataPoint[];
  seasonality?: {
    pattern: 'daily' | 'weekly' | 'monthly' | 'yearly';
    strength: number;
  };
}

export interface TrendDataPoint {
  timestamp: Date;
  value: number;
  confidence: number;
  metadata?: Record<string, any>;
}

export interface TrendMetric {
  id: string;
  name: string;
  category: string;
  unit: string;
  baseline?: number;
  target?: number;
  currentValue: number;
  historicalAverage: number;
  volatility: number;
}

export interface TrendCorrelation {
  sourceId: string;
  targetId: string;
  strength: number;
  direction: 'positive' | 'negative';
  significance: number;
  lag?: number;
}

export interface TrendAnalysis {
  trends: Trend[];
  metrics: TrendMetric[];
  correlations: TrendCorrelation[];
  metadata: {
    timestamp: number;
    timeframe: {
      start: Date;
      end: Date;
    };
    confidence: number;
    coverage: {
      metrics: string[];
      dataPoints: number;
    };
  };
} 