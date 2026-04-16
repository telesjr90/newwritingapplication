/**
 * Represents a numeric range with minimum and maximum values
 */
export interface MetricRange {
  min: number;
  max: number;
}

/**
 * Defines thresholds for categorizing metric values
 */
export interface MetricThresholds {
  low: number;
  medium: number;
  high: number;
}

/**
 * Represents a metric level category
 */
export type MetricLevel = 'low' | 'medium' | 'high';

/**
 * Represents a trend analysis result
 */
export interface TrendAnalysis {
  direction: 'up' | 'down' | 'stable';
  percentage: number;
}
