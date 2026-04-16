import { Character, CharacterArc } from '@/features/analysis/types/character';
import { TextMetricsResult } from '@/features/analysis/types/text-analysis';

export interface AnalysisRequest {
  text: string;
  options?: {
    includeCharacters?: boolean;
    includeThemes?: boolean;
    includeStructure?: boolean;
    includeThroughlines?: boolean;
    maxCharacters?: number;
  };
}

export interface AnalysisResponse {
  analysis: DramaticaAnalysis | null;
  progress: AnalysisProgress;
  error?: AnalysisError;
}

export interface AnalysisProgress {
  stage: AnalysisStage;
  percent: number;
  currentTask: string;
}

export interface AnalysisError {
  code: string;
  message: string;
  details: unknown;
  timestamp: string;
}

export type AnalysisStage = 'initializing' | 'analyzing' | 'complete' | 'error';

export interface Mention {
  text: string;
  index: number;
  context: string;
  confidence: number;
}

export interface DramaticaAnalysis {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  mainCharacter: Character;
  impactCharacter: Character;
  characters: Character[];
  arcs: CharacterArc[];
  metrics: TextMetricsResult;
  throughlines: Record<string, unknown>;
  confidence: number;
}

export interface DomainPattern {
  name: string;
  elements: DomainElement[];
  confidence: number;
}

export interface ThematicPattern {
  name: string;
  elements: string[];
  strength: number;
  evidence: string[];
}

export interface DomainElement {
  name: string;
  description: string;
  impact: number;
  confidence: number;
  evidence: string[];
}
