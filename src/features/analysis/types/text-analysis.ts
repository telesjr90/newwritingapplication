export interface ReadabilityScore {
  overallScore: number;
  fleschKincaid: number;
  gunningFog: number;
  colemanLiau: number;
  smog: number;
  ari: number;
}

export interface LinguisticFeatures {
  passiveVoice: number;
  complexWords: number;
  adverbUsage: number;
  sentenceVariety: number;
  transitionWords: number;
  sentenceLengthVariance?: number; // Optional for backward compatibility
  readabilityScore?: number; // Optional for backward compatibility
}

export interface StyleMetrics {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  vocabularyDiversity: number;
  linguisticFeatures: LinguisticFeatures;
}

export interface TextMetricsResult {
  readability: ReadabilityScore;
  style: StyleMetrics;
  sentiment: {
    overall: number;
    positive: number;
    negative: number;
    neutral: number;
  };
  structure: {
    paragraphLengths: number[];
    sentenceLengths: number[];
    wordLengths: number[];
  };
}

export interface TextAnalysisOptions {
  includeReadability?: boolean;
  includeStyle?: boolean;
  includeSentiment?: boolean;
  includeStructure?: boolean;
}

// Legacy type support
export type LegacyLinguisticFeatures = Omit<
  LinguisticFeatures,
  'sentenceLengthVariance' | 'readabilityScore'
>;
export type LegacyStyleMetrics = Omit<StyleMetrics, 'linguisticFeatures'> & {
  linguisticFeatures: LegacyLinguisticFeatures;
};
