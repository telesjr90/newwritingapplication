import type { DramaticaElement, Quad, Throughline } from '@/types/dramatica/index';

export interface StoryPoint {
  id: string;
  type: 'goal' | 'requirement' | 'consequence' | 'cost';
  element: DramaticaElement;
  description: string;
}

export interface StoryDriver {
  id: string;
  type: 'action' | 'decision';
  element: DramaticaElement;
  description: string;
  impact: number;
}

export interface StoryOutcome {
  type: 'success' | 'failure';
  judgment: 'good' | 'bad';
  resolution: DramaticaElement;
  evidence: string[];
}

export interface StoryStructureAnalysis {
  mainCharacter: {
    throughline: Throughline;
    quad: Quad;
    growth: 'start' | 'stop';
    approach: 'doer' | 'beער';
    problemSolving: 'linear' | 'holistic';
    confidence: number;
  };
  plot: {
    storyPoints: StoryPoint[];
    drivers: StoryDriver[];
    outcome: StoryOutcome;
    confidence: number;
  };
  theme: {
    issue: DramaticaElement;
    counterpoint: DramaticaElement;
    thematic: Quad;
    confidence: number;
  };
  evidence: {
    text: string;
    element: DramaticaElement;
    context: string;
    confidence: number;
  }[];
}

export interface StructureVisualization {
  id: string;
  type: 'mainCharacter' | 'plot' | 'theme';
  data: StoryStructureAnalysis;
  position: {
    x: number;
    y: number;
    level: number;
  };
  connections: {
    target: string;
    type: 'influence' | 'causality' | 'thematic';
    strength: number;
  }[];
} 