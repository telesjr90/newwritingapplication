import { AnalysisType } from '@/features/analysis/types/index';

export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  relatedThemes: {
    themeId: string;
    relationship: string;
    strength: number;
  }[];
  occurrences: ThemeOccurrence[];
  metrics: ThemeMetric[];
}

export interface ThemeOccurrence {
  id: string;
  themeId: string;
  chapter: number;
  context: string;
  strength: number;
  characters: string[];
  evidence: string[];
}

export interface ThemeMetric {
  id: string;
  name: string;
  value: number;
  description?: string;
  confidence: number;
}

export interface ThemeMetrics {
  themeCount: number;
  averageStrength: number;
  thematicCohesion: number;
  complexity: number;
  consistency: number;
}

export interface ThemeAnalysisResult {
  type: AnalysisType.Theme;
  themes: Theme[];
  themeOccurrences: ThemeOccurrence[];
  metrics: ThemeMetrics;
  relationships: {
    source: string;
    target: string;
    type: string;
    strength: number;
  }[];
}
