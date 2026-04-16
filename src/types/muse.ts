export interface IdeaGenerationConfig {
    category?: string;
    complexity?: 'simple' | 'moderate' | 'complex';
    length?: 'short' | 'medium' | 'long';
}

export interface CollaborationConfig {
    mode: 'realtime' | 'async';
    participants?: string[];
    permissions?: string[];
}

export interface MuseState {
    currentIdea?: string;
    collaborators: string[];
    lastUpdate: number;
}

export type WritingSuggestionType = 'completion' | 'revision' | 'enhancement';
export type WritingContextType = 'character_development' | 'scene_dynamics' | 'description' | 'dialogue' | 'pacing';

export interface WritingSuggestion {
  type: WritingSuggestionType;
  content: string;
  confidence: number;
  context: WritingContextType;
}

export interface WritingContext {
  content: string;
  selection?: {
    start: number;
    end: number;
  };
  cursor: number;
  previousContext?: string;
  nextContext?: string;
}

export interface StyleMetrics {
  confidence: number;
}

export interface ToneMetrics extends StyleMetrics {
  formal: number;
  emotional: number;
  descriptive: number;
}

export interface ComplexityMetrics extends StyleMetrics {
  vocabulary: number;
  sentence: number;
  paragraph: number;
}

export interface ConsistencyMetrics extends StyleMetrics {
  voice: number;
  tense: number;
  style: number;
}

export interface StyleAnalysis {
  tone: ToneMetrics;
  complexity: ComplexityMetrics;
  consistency: ConsistencyMetrics;
  suggestions: string[];
  timestamp: string;
} 