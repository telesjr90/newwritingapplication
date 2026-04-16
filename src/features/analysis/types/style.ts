import { AnalysisType } from '@/features/analysis/types/index';

export interface StylePattern {
  id: string;
  type: string;
  frequency: number;
  examples: string[];
  impact: number;
  context?: string;
}

export interface StyleSuggestion {
  id: string;
  type: string;
  description: string;
  examples: string[];
  priority: number;
  category?: string;
}

export interface StyleMetrics {
  readability: number;
  complexity: number;
  consistency: number;
  diversity: number;
  fluency?: number;
  clarity?: number;
}

export interface StyleAnalysisResult {
  type: AnalysisType.Style;
  patterns: StylePattern[];
  suggestions: StyleSuggestion[];
  metrics: StyleMetrics;
}
