import { MetricRange, MetricThresholds } from '@/features/shared/utils/types/metrics';

/**
 * Normalizes a value within a given range to a value between 0 and 1
 */
export function normalizeValue(value: number, range: MetricRange): number {
  const { min, max } = range;
  return (value - min) / (max - min);
}

/**
 * Calculates the percentile of a value within a dataset
 */
export function calculatePercentile(value: number, dataset: number[]): number {
  const sortedData = [...dataset].sort((a, b) => a - b);
  const position = sortedData.filter(x => x < value).length;
  return position / (dataset.length - 1);
}

/**
 * Gets the metric level based on thresholds
 */
export function getMetricLevel(
  value: number,
  thresholds: MetricThresholds
): 'low' | 'medium' | 'high' {
  if (value < thresholds.low) {return 'low';}
  if (value < thresholds.medium) {return 'medium';}
  return 'high';
}

/**
 * Calculates a weighted complexity score
 */
export function calculateComplexityScore(
  metrics: Record<string, number>,
  weights: Record<string, number>
): number {
  let weightedSum = 0;
  let weightSum = 0;

  Object.entries(metrics).forEach(([key, value]) => {
    const weight = weights[key] || 0;
    weightedSum += value * weight;
    weightSum += weight;
  });

  return weightSum > 0 ? weightedSum / weightSum : 0;
}

/**
 * Calculates trend direction and percentage change
 */
export function calculateTrend(
  currentValue: number,
  previousValue: number
): { direction: 'up' | 'down' | 'stable'; percentage: number } {
  if (currentValue === previousValue) {
    return { direction: 'stable', percentage: 0 };
  }

  const percentage = Math.abs(
    ((currentValue - previousValue) / previousValue) * 100
  );

  return {
    direction: currentValue > previousValue ? 'up' : 'down',
    percentage,
  };
}
