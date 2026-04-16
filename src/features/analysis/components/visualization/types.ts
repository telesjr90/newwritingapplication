export interface TimeRange {
  startTime: number;
  endTime: number;
}

export interface ViewportConfig {
  visibleRange: TimeRange;
  width: number;
  height: number;
  padding: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface TimelineInteractions {
  onSegmentClick?: (segmentId: string) => void;
  onEventClick?: (eventId: string) => void;
  onRangeChange?: (range: TimeRange) => void;
  onScaleChange?: (scale: number) => void;
}

export interface TimelineOptions {
  showGrid?: boolean;
  snapToGrid?: boolean;
  gridSize?: number;
  minScale?: number;
  maxScale?: number;
  theme?: {
    background: string;
    text: string;
    grid: string;
    selection: string;
  };
}

export type TimelineAlignment = 'top' | 'center' | 'bottom';

export interface TimelineLayout {
  alignment: TimelineAlignment;
  rowHeight: number;
  eventSpacing: number;
  labelWidth: number;
}

export interface TimelineState {
  currentRange: TimeRange;
  scale: number;
  isDragging: boolean;
  selection?: TimeRange;
}

export interface TimelineUpdate {
  type: 'range' | 'scale' | 'selection' | 'data';
  payload: any;
}
