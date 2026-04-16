import type {
  MouseEvent as ReactMouseEvent,
  WheelEvent as ReactWheelEvent,
} from 'react';
import { AnalysisStage } from '@/types/analysis';

export type ChartWheelEvent = ReactWheelEvent<HTMLDivElement>;
export type ChartMouseEvent = ReactMouseEvent<HTMLDivElement>;

export interface ChartEventHandlers {
  onWheel: (e: ChartWheelEvent) => void;
  onMouseDown: (e: ChartMouseEvent) => void;
  onMouseMove: (e: ChartMouseEvent) => void;
  onMouseUp: (e: ChartMouseEvent) => void;
}

// Analysis Events
export interface AnalysisEvent {
  type: AnalysisEventType;
  stage: AnalysisStage;
  feature?: string;
  timestamp: number;
  data?: any;
}

export type AnalysisEventType =
  | 'stage_started'
  | 'stage_completed'
  | 'feature_started'
  | 'feature_completed'
  | 'error_occurred'
  | 'memory_warning'
  | 'timeout_exceeded';
