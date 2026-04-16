export interface TextAnalysis {
  readability: {
    score: number;
    level: string;
    suggestions: string[];
  };
  style: {
    passiveVoice: number;
    sentenceLengthVariation: number;
    suggestions: string[];
  };
  structure: {
    paragraphCount: number;
    sentenceCount: number;
    suggestions: string[];
  };
  emotions: {
    dominant: string;
    intensity: number;
    suggestions: string[];
  };
}

export interface AnalysisFeedback {
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  details?: string;
}

export interface EditorConfig {
  wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  lineNumbers: 'on' | 'off' | 'relative' | 'interval';
  minimap: { enabled: boolean };
  scrollBeyondLastLine: boolean;
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
}
