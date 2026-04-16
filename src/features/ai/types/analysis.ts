export interface DomainPattern {
  patterns: RegExp[];
  contextual: RegExp[];
}

export interface ThematicPattern {
  name: string;
  pattern: RegExp;
  category: 'character' | 'plot' | 'theme';
  contextPatterns: RegExp[];
}

export interface DomainElement {
  name: string;
  description: string;
  impact: number;
  confidence?: number;
  context?: string[];
}

export interface Mention {
  text: string;
  index: number;
  context: string;
  confidence: number;
}

export interface CharacterTrait {
  name: string;
  strength: number;
  evidence: string[];
}

// Re-export from index.ts
export type {
  Act,
  AnalysisError,
  AnalysisProgress,
  AnalysisRequest,
  AnalysisResponse,
  AnalysisStage,
  CharacterRelationship,
  DomainAnalysisResult,
  DramaticaAnalysis,
  DramaticaCharacter,
  DramaticElement,
  PlotPoint,
  Scene,
  StoryDomain,
  StoryStructure,
  StoryTheme,
  ThematicElement,
} from './index';
