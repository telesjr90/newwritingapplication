import { format } from 'd3-format';

export interface FormatOptions {
  precision?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
}

export const formatNumber = (
  value: number,
  options: FormatOptions = {}
): string => {
  const { precision = 2, prefix = '', suffix = '', locale = 'en-US' } = options;

  const formatter = format(`.${precision}f`);
  return `${prefix}${formatter(value)}${suffix}`;
};

export const formatPercentage = (
  value: number,
  options: FormatOptions = {}
): string => {
  return formatNumber(value * 100, {
    ...options,
    suffix: '%',
    precision: options.precision ?? 1,
  });
};

export const formatMetricValue = (
  value: number,
  metricType: 'score' | 'percentage' | 'count',
  options: FormatOptions = {}
): string => {
  switch (metricType) {
    case 'percentage':
      return formatPercentage(value, options);
    case 'count':
      return formatNumber(value, { ...options, precision: 0 });
    case 'score':
    default:
      return formatNumber(value, options);
  }
};

export const truncateText = (text: string, maxLength: number = 30): string => {
  if (text.length <= maxLength) {return text;}
  return `${text.slice(0, maxLength - 3)}...`;
};
