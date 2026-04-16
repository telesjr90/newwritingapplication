export interface WordCount {
  word: string;
  count: number;
}

export interface TextAnalysis {
  characters: Array<{
    id: string;
    name: string;
    type?: string;
  }>;
  themes: Array<{
    name: string;
    strength: number;
  }>;
  relationships: Map<string, any>;
  metadata?: {
    processedLength: number;
    chunkCount: number;
    processingTime: number;
  };
}

export interface TextValidationResult {
  isValid: boolean;
  errors?: string[];
}

export interface TextProcessingOptions {
  includeWordFrequency?: boolean;
  includeSentimentAnalysis?: boolean;
  includeReadingTime?: boolean;
  language?: string;
}
