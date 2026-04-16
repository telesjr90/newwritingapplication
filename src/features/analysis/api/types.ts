export interface AnalysisMetrics {
  wordCount: number;
  readabilityScore: number;
  clarity: number;
  engagement: number;
  coherence: number;
}

export interface TextAnalysisResponse {
  metrics: AnalysisMetrics;
  suggestions: Array<{
    id: string;
    type: 'grammar' | 'style' | 'clarity';
    message: string;
    position: {
      start: number;
      end: number;
    };
  }>;
}

export interface AnalysisRequest {
  text: string;
  options?: {
    includeMetrics?: boolean;
    includeSuggestions?: boolean;
  };
}

export type AnalysisStatus = 'idle' | 'loading' | 'success' | 'error';
