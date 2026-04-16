import type { DramaticaElement, Quad } from '@/types/dramatica/index';

export interface ThroughlineCharacter {
  id: string;
  name: string;
  archetype: string;
  motivation: DramaticaElement;
  methodology: DramaticaElement;
  evaluation: DramaticaElement;
  purpose: DramaticaElement;
}

export interface ThroughlinePlot {
  id: string;
  act: number;
  signpost: DramaticaElement;
  journey: {
    from: DramaticaElement;
    to: DramaticaElement;
    catalyst: DramaticaElement;
  };
}

export interface ThroughlineTheme {
  id: string;
  issue: DramaticaElement;
  counterpoint: DramaticaElement;
  problem: DramaticaElement;
  solution: DramaticaElement;
  quad: Quad;
}

export interface ThroughlineAnalysis {
  character: ThroughlineCharacter;
  plot: ThroughlinePlot[];
  theme: ThroughlineTheme;
  confidence: number;
  evidence: {
    text: string;
    element: DramaticaElement;
    context: string;
  }[];
}

export interface ThroughlineVisualization {
  id: string;
  type: 'character' | 'plot' | 'theme';
  data: ThroughlineCharacter | ThroughlinePlot | ThroughlineTheme;
  position: {
    x: number;
    y: number;
  };
  connections: {
    target: string;
    strength: number;
  }[];
} 