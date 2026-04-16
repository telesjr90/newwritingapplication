import type { 
  Chart as ChartJS,
  ChartData as ChartJSData,
  ChartOptions as ChartJSOptions,
  ChartTypeRegistry
} from 'chart.js';

declare module 'chart.js' {
  export interface ChartData<
    TType extends keyof ChartTypeRegistry = ChartJS['type'],
    TData = unknown,
    TLabel = unknown
  > extends ChartJSData<TType, TData, TLabel> {}

  export interface ChartOptions<
    TType extends keyof ChartTypeRegistry = ChartJS['type']
  > extends ChartJSOptions<TType> {}
}

declare module 'react-chartjs-2' {
  export interface ChartProps<TType extends keyof ChartTypeRegistry = ChartJS['type']> {
    data: ChartJSData<TType>;
    options?: ChartJSOptions<TType>;
  }
} 