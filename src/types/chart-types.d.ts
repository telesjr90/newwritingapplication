import type { 
  Chart as ChartJS,
  ChartType,
  ChartData as ChartJSData,
  ChartOptions as ChartJSOptions,
  ChartTypeRegistry,
  DefaultDataPoint,
  Plugin,
  UpdateMode,
  LineControllerChartOptions,
  LineControllerDatasetOptions,
  RadarControllerChartOptions,
  RadarControllerDatasetOptions,
  DoughnutControllerChartOptions,
  DoughnutControllerDatasetOptions,
  FillerControllerDatasetOptions,
  CartesianScaleTypeRegistry,
  DoughnutMetaExtensions,
  CoreChartOptions,
  ElementChartOptions,
  PluginChartOptions,
  DatasetChartOptions,
  ScaleChartOptions
} from 'chart.js';

export interface ChartDatasetOptions<TType extends ChartType = ChartType> {
  type?: TType;
  data: Array<DefaultDataPoint<TType>>;
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean | string | { target: number; above: string; below: string };
  tension?: number;
  pointStyle?: string | string[] | HTMLImageElement | HTMLImageElement[];
  pointRadius?: number | number[];
  pointHoverRadius?: number | number[];
  hoverBackgroundColor?: string | string[];
  hoverBorderColor?: string | string[];
  hoverBorderWidth?: number | number[];
}

export interface ChartDataset<TType extends ChartType = ChartType> extends ChartDatasetOptions<TType> {
  label?: string;
  order?: number;
  stack?: string;
  hidden?: boolean;
}

export interface ChartData<TType extends ChartType = ChartType> {
  labels?: string[];
  datasets: ChartDataset<TType>[];
}

export type ChartOptionsType<TType extends ChartType> = Omit<CoreChartOptions<TType>, 'plugins'> &
  ElementChartOptions<TType> &
  PluginChartOptions<TType> &
  DatasetChartOptions<TType> &
  ScaleChartOptions<TType>;

export interface BaseChartOptions {
  responsive?: boolean;
  maintainAspectRatio?: boolean;
  aspectRatio?: number;
  plugins?: {
    legend?: {
      position?: 'top' | 'left' | 'bottom' | 'right' | 'center' | { x: number; y: number };
      align?: 'start' | 'center' | 'end';
      labels?: {
        boxWidth?: number;
        padding?: number;
        generateLabels?: (chart: ChartJS) => Array<{
          text: string;
          fillStyle: string;
          strokeStyle: string;
          lineWidth: number;
          hidden: boolean;
          index: number;
        }>;
      };
    };
    tooltip?: {
      enabled?: boolean;
      mode?: 'point' | 'nearest' | 'index' | 'dataset' | 'x' | 'y';
      intersect?: boolean;
      position?: 'average' | 'nearest';
      callbacks?: {
        beforeTitle?: (tooltipItems: unknown[]) => string | string[];
        title?: (tooltipItems: unknown[]) => string | string[];
        afterTitle?: (tooltipItems: unknown[]) => string | string[];
        beforeBody?: (tooltipItems: unknown[]) => string | string[];
        beforeLabel?: (tooltipItem: unknown) => string | string[];
        label?: (tooltipItem: unknown) => string | string[];
        afterLabel?: (tooltipItem: unknown) => string | string[];
        afterBody?: (tooltipItems: unknown[]) => string | string[];
        beforeFooter?: (tooltipItems: unknown[]) => string | string[];
        footer?: (tooltipItems: unknown[]) => string | string[];
        afterFooter?: (tooltipItems: unknown[]) => string | string[];
      };
    };
  };
  scales?: {
    [key: string]: {
      type?: string;
      display?: boolean;
      position?: 'left' | 'right' | 'top' | 'bottom' | 'center';
      title?: {
        display?: boolean;
        text?: string;
        color?: string;
        font?: {
          family?: string;
          size?: number;
          style?: 'normal' | 'italic' | 'oblique';
          weight?: 'normal' | 'bold' | 'bolder' | 'lighter' | number;
        };
      };
      grid?: {
        display?: boolean;
        color?: string;
        borderColor?: string;
        tickColor?: string;
      };
      min?: number;
      max?: number;
      beginAtZero?: boolean;
    };
  };
  animation?: {
    duration?: number;
    easing?: string;
    delay?: number;
    loop?: boolean;
  } | false;
  transitions?: {
    active?: {
      animation: {
        duration: number;
      };
    };
    resize?: {
      animation: {
        duration: number;
      };
    };
    show?: {
      animations: {
        [key: string]: {
          from: number | string | boolean;
          to: number | string | boolean;
          duration?: number;
          easing?: string;
          delay?: number;
          loop?: boolean;
        };
      };
    };
    hide?: {
      animations: {
        [key: string]: {
          from: number | string | boolean;
          to: number | string | boolean;
          duration?: number;
          easing?: string;
          delay?: number;
          loop?: boolean;
        };
      };
    };
  };
}

export type ChartOptions<TType extends ChartType = ChartType> = BaseChartOptions & ChartOptionsType<TType>;

export type UpdateConfig = {
  mode?: UpdateMode;
  duration?: number;
  easing?: string;
  from?: number | string | boolean;
  to?: number | string | boolean;
  loop?: boolean;
};

export type ChartPlugin<TType extends ChartType = ChartType> = Plugin<TType>; 