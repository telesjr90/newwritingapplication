/**
 * Core analysis types that serve as the foundation for more specific analysis interfaces
 */

export enum AnalysisCategory {
  NARRATIVE = 'narrative',
  CHARACTER = 'character',
  THEME = 'theme',
  PLOT = 'plot',
  EMOTION = 'emotion',
  COGNITIVE = 'cognitive',
  DOMAIN = 'domain',
}

export enum AnalysisStatus {
  IDLE = 'idle',
  ANALYZING = 'analyzing',
  COMPLETE = 'complete',
  ERROR = 'error',
}

/**
 * Base interface for all analysis results
 */
export interface BaseAnalysisResult {
  id: string | number;
  type: AnalysisCategory;
  status: AnalysisStatus;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, unknown>;
}

/**
 * Core metrics interface that all text-based metrics extend
 */
export interface BaseTextMetrics {
  readability: number;
  complexity: {
    vocabulary: number;
    structure: number;
  };
  sentiment: number;
  engagement: number;
}

/**
 * Base interface for analysis suggestions
 */
export interface AnalysisSuggestion {
  type: 'improvement' | 'warning' | 'info';
  message: string;
  details?: string;
}

/**
 * Base interface for analysis progress tracking
 */
export interface AnalysisProgress {
  status: AnalysisStatus;
  progress: number; // 0-100
  message?: string;
  error?: string;
  startTime?: number;
  endTime?: number;
}
