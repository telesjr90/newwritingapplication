import type { DramaticaElement } from '@/types/dramatica/index';

export interface QuadPosition {
  x: number;
  y: number;
  level: number;
}

export interface QuadElement extends DramaticaElement {
  position: QuadPosition;
  children?: QuadElement[];
}

export interface QuadAnalysis {
  element: QuadElement;
  confidence: number;
  evidence: string[];
  context: {
    before: string;
    match: string;
    after: string;
  }[];
}

export interface QuadVisualization {
  element: QuadElement;
  size: number;
  color: string;
  opacity: number;
  highlighted: boolean;
}

export interface QuadInteraction {
  type: 'hover' | 'click' | 'drag';
  element: QuadElement;
  position: QuadPosition;
  timestamp: number;
} 