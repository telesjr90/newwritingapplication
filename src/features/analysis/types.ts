export enum AnalysisType {
  Character = 'character',
  Theme = 'theme',
  Text = 'text',
  Narrative = 'narrative',
}

export enum AnalysisStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Completed = 'completed',
  Failed = 'failed',
}

export interface BaseAnalysisResult {
  id: string;
  type: AnalysisType;
  status: AnalysisStatus;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, unknown>;
}

export interface Character {
  id: string;
  name: string;
  description: string;
  traits: string[];
  relationships: Array<{
    characterId: string;
    type: string;
    strength: number;
  }>;
  arc: {
    type: string;
    progression: number;
    milestones: Array<{
      description: string;
      chapter: number;
    }>;
  };
  appearances: Array<{
    chapter: number;
    scenes: number[];
    significance: number;
  }>;
}

export interface CharacterAnalysisResult extends BaseAnalysisResult {
  type: AnalysisType.Character;
  characters: Character[];
  mainCharacter?: Character;
  characterRelationships: Array<{
    source: string;
    target: string;
    type: string;
    strength: number;
  }>;
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  occurrences: Array<{
    chapter: number;
    context: string;
    significance: number;
  }>;
  relatedThemes: Array<{
    themeId: string;
    correlation: number;
  }>;
}

export interface ThemeAnalysisResult extends BaseAnalysisResult {
  type: AnalysisType.Theme;
  themes: Theme[];
  primaryTheme?: Theme;
  themeConnections: Array<{
    source: string;
    target: string;
    correlation: number;
  }>;
}

export interface TextMetrics {
  readability: {
    fleschKincaid: number;
    gunningFog: number;
    smog: number;
  };
  style: {
    sentenceVariety: number;
    vocabularyRichness: number;
    dialogueToNarration: number;
  };
  structure: {
    paragraphLength: number;
    sentenceLength: number;
    chapterBalance: number;
  };
}

export interface TextAnalysisResult extends BaseAnalysisResult {
  type: AnalysisType.Text;
  metrics: TextMetrics;
  suggestions: Array<{
    type: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
    location?: {
      chapter: number;
      paragraph: number;
    };
  }>;
}

export interface PlotPoint {
  id: string;
  type: string;
  description: string;
  chapter: number;
  significance: number;
  connectedPoints: string[];
}

export interface NarrativeAnalysisResult extends BaseAnalysisResult {
  type: AnalysisType.Narrative;
  plotPoints: PlotPoint[];
  structure: {
    pacing: number;
    tension: number;
    coherence: number;
  };
  arcs: Array<{
    type: string;
    resolution: number;
    keyPoints: string[];
  }>;
}

export interface AnalysisResult extends CharacterAnalysisResult {
  theme: ThemeAnalysisResult;
  text: TextAnalysisResult;
  narrative: NarrativeAnalysisResult;
}

export interface AnalysisFilters {
  type?: AnalysisType;
  status?: AnalysisStatus;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface AnalysisParams {
  text: string;
  options?: {
    includeBeliefs?: boolean;
    includeRelationships?: boolean;
    includeThemes?: boolean;
    depth?: 'quick' | 'standard' | 'deep';
  };
}

export interface AnalysisState {
  status: 'idle' | 'running' | 'complete' | 'error';
  progress: number;
  results: AnalysisResult | null;
  error?: string;
}

export interface AnalysisEngine {
  analyze(params: AnalysisParams): Promise<AnalysisResult>;
  cancel(): void;
}
