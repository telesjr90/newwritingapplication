import type { ChartData, ChartOptions } from 'chart.js';

export type ChartType = 'line' | 'radar' | 'bubble' | 'scatter';

export interface ChartProps<T extends ChartType = ChartType> {
  data: ChartData<T>;
  options?: ChartOptions<T>;
}

export interface ChartDimensions {
  width?: number;
  height?: number;
}

export interface RadarChartData extends ChartData<'radar'> {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor: string;
    borderColor: string;
    pointBackgroundColor: string;
  }>;
}

export interface LineChartData extends ChartData<'line'> {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    fill: boolean;
    borderColor: string;
    tension: number;
  }>;
} 