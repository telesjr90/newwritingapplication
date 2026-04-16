import { MetricThresholds } from '@/features/analysis/utils/accessibility/metrics/calculationUtils';

export const getAriaLabel = (
  metricName: string,
  value: number,
  formattedValue: string,
  trend?: { direction: 'up' | 'down' | 'stable'; percentage: number }
): string => {
  let label = `${metricName}: ${formattedValue}`;

  if (trend) {
    const trendText =
      trend.direction === 'stable'
        ? 'unchanged'
        : `${trend.direction} by ${trend.percentage.toFixed(1)}%`;
    label += `, ${trendText} from previous value`;
  }

  return label;
};

export const getMetricDescription = (
  value: number,
  thresholds: MetricThresholds,
  descriptions: Record<'low' | 'medium' | 'high', string>
): string => {
  const { low, medium } = thresholds;

  if (value < low) {return descriptions.low;}
  if (value < medium) {return descriptions.medium;}
  return descriptions.high;
};

export const getSortDescription = (
  sortField: string | null,
  sortDirection: 'asc' | 'desc' | null
): string => {
  if (!sortField || !sortDirection) {
    return 'Not sorted';
  }

  const direction = sortDirection === 'asc' ? 'ascending' : 'descending';
  return `Sorted by ${sortField} in ${direction} order`;
};

export const getChartAriaLabel = (
  chartType: string,
  dataPoints: number,
  valueRange: { min: number; max: number }
): string => {
  return `${chartType} chart with ${dataPoints} data points, ranging from ${valueRange.min} to ${valueRange.max}`;
};

export const getKeyboardInstructions = (
  interactionType: 'chart' | 'list' | 'table'
): string => {
  switch (interactionType) {
    case 'chart':
      return 'Use arrow keys to navigate between data points. Press Enter to select a point.';
    case 'list':
      return 'Use up and down arrow keys to navigate list items. Press Enter to select an item.';
    case 'table':
      return 'Use arrow keys to navigate cells. Press Enter to interact with a cell.';
    default:
      return '';
  }
};
