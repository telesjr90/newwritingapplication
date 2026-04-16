import type { ChartEventHandlers } from '@/types/events';
import { Chart } from 'chart.js/auto';
import type { CSSProperties, MutableRefObject, ReactNode } from 'react';

export interface ChartInteractionsConfig {
  chartRef: MutableRefObject<Chart>;
  containerProps: ChartEventHandlers & {
    style: CSSProperties;
  };
  zoomLevel: number;
  isPanning: boolean;
}

export interface ChartInteractionsProps {
  children: (config: ChartInteractionsConfig) => ReactNode;
  onZoomChange?: (factor: number) => void;
  onPanChange?: (offset: { x: number; y: number }) => void;
  onSelectionChange?: (range: { start: number; end: number }) => void;
}

export interface ChartZoomState {
  factor: number;
  offset: { x: number; y: number };
}

export interface ChartSelectionRange {
  start: number;
  end: number;
}

export type ChartType = Chart;

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  pointBackgroundColor?: string;
  hoverBackgroundColor?: string[];
  fill?: boolean;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartOptions {
  responsive?: boolean;
  maintainAspectRatio?: boolean;
  scales?: {
    r?: {
      beginAtZero?: boolean;
      max?: number;
    };
  };
  animation?: {
    animateScale?: boolean;
    animateRotate?: boolean;
    duration?: number;
  };
  plugins?: {
    legend?: {
      position?: 'top' | 'bottom' | 'left' | 'right';
      labels?: {
        generateLabels?: (chart: ChartType) => Array<{
          text: string;
          fillStyle: string;
          strokeStyle: string;
          hidden: boolean;
          lineCap: string;
          lineWidth: number;
        }>;
      };
    };
    tooltip?: {
      callbacks?: {
        label?: (context: { dataIndex: number }) => string[];
      };
    };
  };
}
