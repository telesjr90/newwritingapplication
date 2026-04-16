export type AnalysisType =
  | 'character'
  | 'theme'
  | 'style'
  | 'emotion'
  | 'scene'
  | 'story'
  | 'visualization';

export interface AnalysisProgress {
  stage: string;
  progress: number;
  message: string;
}

export interface Character {
  id: string;
  name: string;
  mentions: number;
  traits?: string[];
  relationships?: Array<{
    character: string;
    type: string;
    strength: number;
  }>;
  importance: number;
  firstAppearance?: {
    location: string;
    context: string;
  };
}

export interface Scene {
  id: string;
  number: number;
  timing: string;
  description: string;
  characters: string[];
  location?: string;
  duration?: string;
  mood?: string;
  importance: number;
}

export interface Theme {
  id: string;
  name: string;
  strength: number;
  occurrences: number;
  relatedThemes?: string[];
  examples: Array<{
    text: string;
    location: string;
  }>;
}

export interface Emotion {
  id: string;
  name: string;
  intensity: number;
  occurrences: number;
  context?: string;
  character?: string;
  location?: string;
}

export interface StoryPoint {
  id: string;
  type: 'plot_point' | 'conflict' | 'resolution' | 'revelation' | 'turning_point';
  description: string;
  location: string;
  importance: number;
  characters?: string[];
  relatedThemes?: string[];
  impact?: string;
}

export interface StyleMetrics {
  readability: {
    score: number;
    grade: number;
    level: 'Basic' | 'Intermediate' | 'Advanced' | 'Expert';
  };
  complexity: {
    score: number;
    vocabulary: number;
    sentenceStructure: number;
  };
  tone: {
    primary: string;
    secondary?: string;
    consistency: number;
  };
  pacing: {
    score: number;
    variation: number;
    recommendations?: string[];
  };
}

export interface DocumentSegment {
  id: string;
  title?: string;
  content: string;
  startLine: number;
  endLine: number;
  type?: 'chapter' | 'scene' | 'section';
  metadata?: Record<string, unknown>;
}

export interface AnalysisInsight {
  title: string;
  category: string;
  description: string;
}

export interface AnalysisResult {
  styleMetrics: {
    wordCount: number;
    sentenceCount: number;
    paragraphCount: number;
    averageWordLength: number;
    averageSentenceLength: number;
    averageParagraphLength: number;
    linguisticFeatures: {
      passiveVoice: number;
      adverbUsage: number;
      complexWords: number;
    };
  };
  readabilityScore: {
    fleschKincaid: {
      grade: number;
    };
    gunningFog: {
      grade: number;
    };
    smog: {
      grade: number;
    };
    overallScore: number;
    targetAudience: string;
  };
  toneAnalysis: {
    overall: {
      primary: string;
      secondary: string[];
    };
    emotionalArcs: Array<{
      type: string;
      confidence: number;
    }>;
  };
  pacingAnalysis: {
    overall: {
      rating: string;
      consistency: number;
    };
    rhythm: {
      pattern: string;
      effectiveness: number;
    };
  };
  genreClassification: {
    primary: {
      genre: string;
      confidence: number;
    };
    secondary: Array<{
      genre: string;
      confidence: number;
    }>;
  };
  writingStyle: {
    fingerprint: {
      uniqueness: number;
      consistency: number;
    };
    distinctiveness: {
      score: number;
    };
  };
  analysis: {
    insights: AnalysisInsight[];
  };
}

export interface AnalysisHistoryEntry {
  timestamp: Date;
  result: AnalysisResult;
  metadata?: {
    version: string;
    changes?: string[];
    user?: string;
  };
}

export interface AnalysisConfig {
  characterAnalysis: {
    enabled: boolean;
    minConfidence: number;
    minMentions: number;
    relationshipAnalysis: boolean;
    traitAnalysis: boolean;
  };
  themeAnalysis: {
    enabled: boolean;
    minConfidence: number;
    minOccurrences: number;
  };
  emotionAnalysis: {
    enabled: boolean;
    minConfidence: number;
    characterBased: boolean;
  };
  sceneAnalysis: {
    enabled: boolean;
    minConfidence: number;
    minSceneLength: number;
  };
  styleAnalysis: {
    enabled: boolean;
    metrics: string[];
    customRules?: Record<string, unknown>;
  };
  storyPointAnalysis: {
    enabled: boolean;
    minConfidence: number;
    types: string[];
  };
}

export interface AnalysisPanelProps {
  documentId: string;
  content: string;
  analysis: AnalysisResult;
  isAnalyzing: boolean;
  onUpdate?: (result: Partial<AnalysisResult>) => void;
}

export interface RealTimeAnalysisProps extends AnalysisPanelProps {
  refreshInterval?: number;
  autoUpdate?: boolean;
}

export interface CharacterAnalysisPanelProps extends AnalysisPanelProps {
  showRelationships?: boolean;
  showTraits?: boolean;
}

export interface ThemeAnalysisPanelProps extends AnalysisPanelProps {
  showExamples?: boolean;
  minStrength?: number;
}

export interface StyleMetricsPanelProps extends AnalysisPanelProps {
  showRecommendations?: boolean;
  metrics?: string[];
}

export interface EmotionAnalysisPanelProps extends AnalysisPanelProps {
  showContext?: boolean;
  groupByCharacter?: boolean;
}

export interface SceneAnalysisPanelProps extends AnalysisPanelProps {
  showCharacters?: boolean;
  showMood?: boolean;
}

export interface StoryPointsPanelProps extends AnalysisPanelProps {
  types?: string[];
  showImpact?: boolean;
}
