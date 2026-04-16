export enum StoryDomain {
  Universe = 'universe',
  Physics = 'physics',
  Psychology = 'psychology',
  Mind = 'mind'
}

export type DramaticaArchetype = 
  | 'protagonist'
  | 'antagonist'
  | 'guardian'
  | 'contagonist'
  | 'reason'
  | 'emotion'
  | 'sidekick'
  | 'skeptic';

export interface ThematicElement {
  name: string;
  category: string;
  evidence: string[];
  strength: number;
}

export interface StoryStructure {
  act: number;
  signpost: number;
  journey: string;
  throughline: string;
  concerns: string[];
  issues: string[];
}

export interface DramaticaCharacter {
  name: string;
  archetype: DramaticaArchetype;
  motivation: string;
  methodology: string;
  evaluation: string;
  purpose: string;
  traits: string[];
  relationships: Array<{
    character: string;
    dynamic: string;
    conflict: string;
  }>;
}

export interface StoryGoal {
  type: 'obtaining' | 'doing' | 'learning' | 'understanding' | 
        'becoming' | 'conceptualizing';
  description: string;
  obstacles: string[];
  requirements: string[];
  consequences: string[];
  costs: string[];
  dividends: string[];
  prerequisites: string[];
  preconditions: string[];
  forewarnings: string[];
}

export interface StoryTheme {
  issue: string;
  counterpoint: string;
  problem: string;
  solution: string;
  symptoms: string[];
  response: string[];
  catalyst: string[];
  inhibitor: string[];
}

export interface DramaticaAnalysis {
  mainCharacter: DramaticaCharacter;
  impactCharacter: DramaticaCharacter;
  goal: StoryGoal;
  theme: StoryTheme;
  structure: StoryStructure;
  throughlines: {
    overall: string;
    mainCharacter: string;
    impactCharacter: string;
    relationship: string;
  };
  domains: {
    overall: StoryDomain;
    mainCharacter: StoryDomain;
    impactCharacter: StoryDomain;
    relationship: StoryDomain;
  };
  confidence: number;
}

export interface DomainAnalysisResult {
  mainCharacterDomain: StoryDomain;
  impactCharacterDomain: StoryDomain;
  overallStoryDomain: StoryDomain;
  subjectiveStoryDomain: StoryDomain;
  thematicElements: ThematicElement[];
  confidence: number;
}

export interface DomainEvidence {
  domain: StoryDomain;
  score: number;
  evidence: string[];
}

export interface DomainPattern {
  patterns: RegExp[];
  contextual: RegExp[];
}

export interface ThematicPattern {
  name: string;
  pattern: RegExp;
  category: string;
  contextPatterns: RegExp[];
}

export interface CharacterDomainAnalysis {
  character: string;
  domain: StoryDomain;
  evidence: DomainEvidence[];
  confidence: number;
}

export interface StoryStructureAnalysis {
  acts: {
    number: number;
    domain: StoryDomain;
    evidence: string[];
  }[];
  throughlines: {
    character: string;
    domain: StoryDomain;
    evidence: string[];
  }[];
  confidence: number;
}

export interface DramaticaAnalysisConfig {
  minConfidence: number;
  maxParagraphLength: number;
  contextWindowSize: number;
  thematicThreshold: number;
  evidenceThreshold: number;
}

export interface AnalysisMetadata {
  timestamp: number;
  version: string;
  processingTime: number;
  textLength: number;
  paragraphCount: number;
  characterCount: number;
} 