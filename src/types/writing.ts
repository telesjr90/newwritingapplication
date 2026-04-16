export interface WritingLevel {
  name: string;
  minScore: number;
  maxScore: number;
}

export interface LevelCriteria {
  sentenceComplexity: number;
  wordVariety: number;
  styleConsistency: number;
  grammarAccuracy: number;
}

export interface WritingMetrics {
  readabilityScore: number;
  wordCount: number;
  sentenceCount: number;
  averageWordsPerSentence: number;
  readingTime?: number;
  criteria: {
    sentenceComplexity: number;
    wordVariety: number;
    styleConsistency: number;
    grammarAccuracy: number;
  };
}

export interface HighlightRule {
  id: string;
  pattern: RegExp | string;
  color: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
  explanation: string;
  replacement?: string;
}

export interface HighlightInfo {
  id: string;
  start: number;
  end: number;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

export interface Suggestion {
  id: string;
  type: string;
  message: string;
  start: number;
  end: number;
  replacement?: string;
}

export interface WritingState {
  content: string;
  metrics: WritingMetrics;
  suggestions: Suggestion[];
  selectedHighlights: string[];
  isAnalyzing: boolean;
  error?: string;
}

export interface WritingStats {
  readabilityScore: number;
  wordCount: number;
  sentenceCount: number;
  averageWordsPerSentence: number;
  criteria: LevelCriteria;
}

export interface DraftVersion {
  id: string;
  content: string;
  metrics: WritingMetrics;
  timestamp: number;
} 