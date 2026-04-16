export type AnalysisStage = 'initializing' | 'analyzing' | 'complete' | 'error';

export interface AnalysisProgress {
  stage: AnalysisStage;
  percent: number;
  currentTask: string;
}

export interface AnalysisError {
  code: string;
  message: string;
  details: unknown;
  timestamp: string;
}

export interface AnalysisRequest {
  text: string;
  options?: {
    includeCharacters?: boolean;
    includeThemes?: boolean;
    includeStructure?: boolean;
    includeThroughlines?: boolean;
    maxCharacters?: number;
  };
}

export interface AnalysisResponse {
  analysis: DramaticaAnalysis | null;
  progress: AnalysisProgress;
  error?: AnalysisError;
}

export interface DramaticaCharacter {
  id: string;
  name: string;
  role: string;
  description: string;
  traits: string[];
  arc: string;
  goals: string[];
  conflicts: string[];
  relationships: CharacterRelationship[];
  mentions: Mention[];
  confidence: number;
}

export interface CharacterRelationship {
  characterId: string;
  type: string;
  description: string;
  strength: number;
}

export interface StoryStructure {
  acts: Act[];
  dramaticElements: DramaticElement[];
  throughlines: Record<string, unknown>;
  plotPoints: PlotPoint[];
  analysis: {
    coherence: number;
    pacing: number;
    tension: number;
    thematicStrength: number;
  };
}

export interface Act {
  number: number;
  name: string;
  description: string;
  scenes: Scene[];
}

export interface Scene {
  id: string;
  name: string;
  description: string;
  summary: string;
  characters: string[];
  location: string;
  timeframe: string;
  significance: number;
  themes: string[];
  plotPoints: PlotPoint[];
}

export interface PlotPoint {
  type: string;
  description: string;
  impact: number;
}

export interface DramaticElement {
  type:
    | 'goal'
    | 'requirement'
    | 'consequence'
    | 'cost'
    | 'dividend'
    | 'prerequisite';
  description: string;
}

export interface StoryTheme {
  issue: string;
  counterpoint: string;
  problem: string;
  solution: string;
  elements: ThematicElement[];
}

export interface ThematicElement {
  type: string;
  description: string;
  symbolism: string[];
}

export interface StoryDomain {
  type: string;
  elements: DomainElement[];
}

export interface DomainElement {
  name: string;
  description: string;
  impact: number;
}

export interface DomainAnalysisResult {
  mainCharacterDomain: StoryDomain;
  impactCharacterDomain: StoryDomain;
  overallStoryDomain: StoryDomain;
  subjectiveStoryDomain: StoryDomain;
  thematicElements: ThematicElement[];
  confidence: number;
}

export interface DramaticaAnalysis {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  mainCharacter: DramaticaCharacter;
  impactCharacter: DramaticaCharacter;
  goal: {
    description: string;
    requirements: string[];
    consequences: string[];
    costs: string[];
    dividends: string[];
    prerequisites: string[];
  };
  theme: StoryTheme;
  structure: StoryStructure;
  throughlines: Record<string, unknown>;
  domains: {
    overall: StoryDomain;
    mainCharacter: StoryDomain;
    impactCharacter: StoryDomain;
    relationship: StoryDomain;
  };
  confidence: number;
}
