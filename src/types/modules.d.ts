/// <reference types="vite/client" />

declare module 'chart.js' {
  export * from 'chart.js';
  export interface ChartTypeRegistry {
    line: {
      chartOptions: import('./chart-types').ChartOptions<'line'>;
      datasetOptions: import('./chart-types').ChartDatasetOptions<'line'>;
      defaultDataPoint: number;
    };
    radar: {
      chartOptions: import('./chart-types').ChartOptions<'radar'>;
      datasetOptions: import('./chart-types').ChartDatasetOptions<'radar'>;
      defaultDataPoint: number;
    };
  }
}

declare module 'react-chartjs-2' {
  import type { ChartData, ChartOptions } from '@/types/chart-types';
  import type { ChartType } from 'chart.js';
  import type { ReactElement } from 'react';

  export interface ChartProps<TType extends ChartType = ChartType> {
    data: ChartData<TType>;
    options?: ChartOptions<TType>;
  }

  export function Line(props: ChartProps<'line'>): ReactElement;
  export function Radar(props: ChartProps<'radar'>): ReactElement;
}

declare module 'cytoscape' {
  import type { Core } from 'cytoscape';

  export interface CytoscapeOptions {
    container: HTMLElement;
    elements?: any[];
    style?: any[];
    layout?: any;
    zoom?: number;
    pan?: { x: number; y: number };
    minZoom?: number;
    maxZoom?: number;
    zoomingEnabled?: boolean;
    userZoomingEnabled?: boolean;
    panningEnabled?: boolean;
    userPanningEnabled?: boolean;
    boxSelectionEnabled?: boolean;
    selectionType?: 'single' | 'additive';
    touchTapThreshold?: number;
    desktopTapThreshold?: number;
    autolock?: boolean;
    autoungrabify?: boolean;
    autounselectify?: boolean;
  }

  const cytoscape: {
    (options: CytoscapeOptions): Core;
    use(extension: any): void;
  };

  export default cytoscape;
}

declare module 'lucide-react' {
  import type { FC, SVGProps } from 'react';

  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    color?: string;
    strokeWidth?: number | string;
  }

  export const Edit2: FC<IconProps>;
  export const Save: FC<IconProps>;
  export const X: FC<IconProps>;
  export const Plus: FC<IconProps>;
  export const Trash2: FC<IconProps>;
  export const Upload: FC<IconProps>;
  export const Download: FC<IconProps>;
  export const KeyRound: FC<IconProps>;
}

declare module 'dramatica' {
  export * from './dramatica';
}

declare module 'integration' {
  export * from './integration/analyticsMonitoring';
  export * from './integration/core';
  export * from './integration/dramaticaAnalysis';
}

declare module 'logging' {
  export * from './logging/config';
  export * from './logging/core';
}

declare module 'performance' {
  export * from './performance/core';
}

declare module 'validation' {
  export * from './validation/core';
}

declare module 'worker' {
  export * from './worker/core';
}
