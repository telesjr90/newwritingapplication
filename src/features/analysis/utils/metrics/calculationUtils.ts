export interface MetricRange {
  min: number;
  max: number;
  optimal?: number;
}

export interface MetricThresholds {
  low: number;
  medium: number;
  high: number;
}

export const normalizeValue = (value: number, range: MetricRange): number => {
  const { min, max } = range;
  return (value - min) / (max - min);
};

export const calculatePercentile = (
  value: number,
  dataset: number[]
): number => {
  const sortedData = [...dataset].sort((a, b) => a - b);
  const index = sortedData.findIndex(v => v >= value);
  return index / sortedData.length;
};

export const getMetricLevel = (
  value: number,
  thresholds: MetricThresholds
): 'low' | 'medium' | 'high' => {
  const { low, medium, high } = thresholds;
  if (value < low) {return 'low';}
  if (value < medium) {return 'medium';}
  return 'high';
};

export const calculateComplexityScore = (
  metrics: Record<string, number>,
  weights: Record<string, number>
): number => {
  const weightSum = Object.values(weights).reduce((sum, w) => sum + w, 0);

  return Object.entries(metrics).reduce((score, [key, value]) => {
    const weight = weights[key] || 0;
    return score + (value * weight) / weightSum;
  }, 0);
};

export const calculateTrend = (
  currentValue: number,
  previousValue: number
): { direction: 'up' | 'down' | 'stable'; percentage: number } => {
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
};
