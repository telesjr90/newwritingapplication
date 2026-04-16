import { MetricRange, MetricThresholds, TrendAnalysis } from '@/features/shared/utils/types/metrics';

/**
 * Generates an ARIA label for a metric value
 */
export function getAriaLabel(
  metricName: string,
  value: number,
  formattedValue: string,
  trend?: TrendAnalysis
): string {
  let label = `${metricName}: ${formattedValue}`;

  if (trend) {
    if (trend.direction === 'stable') {
      label += ', unchanged from previous value';
    } else {
      label += `, ${trend.direction} by ${trend.percentage.toFixed(1)}% from previous value`;
    }
  }

  return label;
}

/**
 * Gets a description for a metric based on its value and thresholds
 */
export function getMetricDescription(
  value: number,
  thresholds: MetricThresholds,
  descriptions: Record<'low' | 'medium' | 'high', string>
): string {
  if (value < thresholds.low) {return descriptions.low;}
  if (value < thresholds.medium) {return descriptions.medium;}
  return descriptions.high;
}

/**
 * Generates a description for the current sort state
 */
export function getSortDescription(
  sortField: string | null,
  sortDirection: 'asc' | 'desc' | null
): string {
  if (!sortField || !sortDirection) {return 'Not sorted';}
  return `Sorted by ${sortField} in ${sortDirection === 'asc' ? 'ascending' : 'descending'} order`;
}

/**
 * Generates an ARIA label for a chart
 */
export function getChartAriaLabel(
  chartType: string,
  dataPoints: number,
  range: MetricRange
): string {
  return `${chartType} chart with ${dataPoints} data points, ranging from ${range.min} to ${range.max}`;
}

/**
 * Gets keyboard navigation instructions based on interaction type
 */
export function getKeyboardInstructions(
  interactionType: 'chart' | 'list' | 'table'
): string {
  const instructions: Record<string, string> = {
    chart: 'Use arrow keys to navigate between data points. Press Enter to select a point.',
    list: 'Use up and down arrow keys to navigate list items. Press Enter to select an item.',
    table: 'Use arrow keys to navigate cells. Press Enter to interact with a cell.',
  };

  return instructions[interactionType] || '';
}
