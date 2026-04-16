export interface AISuggestion {
  id: string;
  type: 'belief' | 'value' | 'conflict' | 'relationship';
  content: string;
  confidence: number;
  explanation: string;
  relatedText?: {
    start: number;
    end: number;
    content: string;
  };
}

export interface AISentimentAnalysis {
  overall: number; // -1 to 1
  segments: Array<{
    text: string;
    sentiment: number;
    confidence: number;
  }>;
  emotionalShifts: Array<{
    from: string;
    to: string;
    position: number;
    intensity: number;
  }>;
}

export interface AITheme {
  name: string;
  confidence: number;
  occurrences: Array<{
    text: string;
    position: number;
    strength: number;
  }>;
  relatedThemes: string[];
}

export interface AICharacterArc {
  characterName: string;
  confidence: number;
  arc: {
    startingState: string;
    endingState: string;
    keyMoments: Array<{
      description: string;
      position: number;
      impact: number;
    }>;
  };
  beliefs: {
    initial: string[];
    changed: string[];
    unchanged: string[];
  };
}

export interface AIPattern {
  type: 'narrative' | 'character' | 'thematic' | 'structural';
  name: string;
  confidence: number;
  description: string;
  occurrences: Array<{
    text: string;
    position: number;
  }>;
  significance: string;
}

export interface AISymbol {
  symbol: string;
  meaning: string;
  confidence: number;
  occurrences: Array<{
    text: string;
    position: number;
    context: string;
  }>;
  connections: Array<{
    type: 'theme' | 'character' | 'plot';
    target: string;
    strength: number;
  }>;
}

export interface NarrativeStructure {
  type: 'linear' | 'nonlinear' | 'circular' | 'nested';
  confidence: number;
  elements: {
    exposition: Array<{ position: number; content: string }>;
    risingAction: Array<{ position: number; content: string }>;
    climax: { position: number; content: string };
    fallingAction: Array<{ position: number; content: string }>;
    resolution: { position: number; content: string };
  };
  subplots: Array<{
    id: string;
    description: string;
    relatedCharacters: string[];
    arc: {
      start: number;
      peak: number;
      end: number;
    };
  }>;
}

export interface RelationshipNetwork {
  nodes: Array<{
    id: string;
    type: 'character' | 'group' | 'entity';
    name: string;
    importance: number;
  }>;
  edges: Array<{
    source: string;
    target: string;
    type: 'positive' | 'negative' | 'neutral' | 'complex';
    strength: number;
    dynamics: Array<{
      time: number;
      change: 'strengthen' | 'weaken' | 'transform';
      cause: string;
    }>;
  }>;
  communities: Array<{
    id: string;
    members: string[];
    cohesion: number;
    centralFigure: string;
  }>;
}

export interface AIAnalysisOptions {
  maxSuggestions?: number;
  minConfidence?: number;
  focusAreas?: ('beliefs' | 'values' | 'conflicts' | 'relationships')[];
  temperature?: number;
  includeAnalysis?: {
    sentiment?: boolean;
    themes?: boolean;
    characterArcs?: boolean;
    patterns?: boolean;
    symbols?: boolean;
    narrativeStructure?: boolean;
    relationships?: boolean;
    patterns?: {
      enabled: boolean;
      types?: ('narrative' | 'character' | 'thematic' | 'structural')[];
      minOccurrences?: number;
    };
  };
  advanced?: {
    crossReferencing?: boolean;
    temporalAnalysis?: boolean;
    contextualDepth?: 'shallow' | 'medium' | 'deep';
    confidenceThresholds?: {
      [K in keyof AIAnalysisResponse]?: number;
    };
  };
}

export interface AIAnalysisResponse {
  suggestions: AISuggestion[];
  sentiment?: AISentimentAnalysis;
  themes?: AITheme[];
  characterArcs?: AICharacterArc[];
  patterns?: AIPattern[];
  symbols?: AISymbol[];
  narrativeStructure?: NarrativeStructure;
  relationshipNetwork?: RelationshipNetwork;
  crossReferences?: Array<{
    type: 'theme' | 'character' | 'symbol' | 'event';
    source: {
      type: string;
      id: string;
      content: string;
    };
    target: {
      type: string;
      id: string;
      content: string;
    };
    strength: number;
    explanation: string;
  }>;
  metadata: {
    model: string;
    processingTime: number;
    tokenCount: number;
    confidenceScores: {
      [key: string]: number;
    };
  };
}

export interface AIStreamOptions {
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    frequencyPenalty?: number;
    presencePenalty?: number;
    stop?: string[];
    model?: string;
}

export interface AIResponse {
    id: string;
    created: number;
    model: string;
    choices: Array<{
        text: string;
        index: number;
        logprobs: number | null;
        finish_reason: string | null;
    }>;
    usage: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
}

export interface AIError {
    code: string;
    message: string;
    type: string;
    param?: string;
} 