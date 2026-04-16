export interface TrendData {
  timestamp: Date;
  value: number;
}

export interface PeriodComparison {
  currentValue: number;
  previousValue: number;
  percentageChange: number;
  trend: 'up' | 'down' | 'stable';
}

export interface CustomMetric {
  label: string;
  value: number;
  format?: (value: number) => string;
  color?: string;
}

export interface StatsCardData {
  title: string;
  value: number;
  icon: string;
  trendData: TrendData[];
  comparison: PeriodComparison;
  customMetrics?: CustomMetric[];
  format?: (value: number) => string;
  tooltipContent?: string;
  color?: string;
}
