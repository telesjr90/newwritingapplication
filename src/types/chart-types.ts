import type { 
  Chart,
  ChartType,
  ChartData as ChartJSData,
  ChartOptions as ChartJSOptions,
  ChartTypeRegistry,
  DefaultDataPoint
} from 'chart.js';

export interface BaseChartProps<
  TType extends ChartType = ChartType,
  TData = DefaultDataPoint<TType>,
  TLabel = unknown
> {
  data: ChartJSData<TType, TData, TLabel>;
  options?: ChartJSOptions<TType>;
}

export interface ChartDataset<
  TType extends ChartType = ChartType,
  TData = DefaultDataPoint<TType>
> {
  data: TData[];
  label?: string;
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean;
  tension?: number;
}

export interface LineChartData extends ChartJSData<'line'> {
  datasets: Array<ChartDataset<'line'>>;
}

export interface RadarChartData extends ChartJSData<'radar'> {
  datasets: Array<ChartDataset<'radar'>>;
} 