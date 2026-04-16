// Core Analysis Types
export interface AnalysisOptions {
  confidenceThreshold?: number;
  relationshipThreshold?: number;
  includeDialogue?: boolean;
  includeSentiment?: boolean;
  maxCharacters?: number;
}

export interface DramaticaAnalysis {
  characters: AnalyzedCharacter[];
  relationships: AnalyzedRelationship[];
  structure: StoryStructure;
  themes: ThematicElement[];
  metadata: {
    timestamp: string;
    analyzerVersion: string;
    processingTime: number;
    confidence: ConfidenceLevel;
  };
  centrality: CentralityMetrics;
}

export interface AnalysisProgress {
  stage:
    | 'preprocessing'
    | 'character-analysis'
    | 'relationship-analysis'
    | 'structure-analysis'
    | 'theme-analysis'
    | 'dramatic-analysis'
    | 'throughline-analysis'
    | 'finalizing';
  progress: number;
  currentTask?: string;
  estimatedTimeRemaining: number;
}

// Character Detection Types
export interface DetectedCharacter {
  id: string;
  name: string;
  mentions: Mention[];
  confidence: number;
  traits?: CharacterTrait[];
  archetype?: string;
}

export interface Mention {
  text: string;
  startIndex: number;
  endIndex: number;
  confidence: ConfidenceLevel;
  context: string;
}

export interface CharacterTrait {
  name: string;
  confidence: ConfidenceLevel;
  sentiment: number;
  source: 'action' | 'dialogue' | 'description';
}

export interface CharacterDetectionResult {
  characters: DetectedCharacter[];
  confidence: number;
  metadata: {
    processingTime: number;
    textLength: number;
    characterCount: number;
  };
}

export interface ValidationResult {
  isValid: boolean;
  reason?: string;
}

// Relationship Analysis Types
export interface AnalyzedRelationship {
  id: string;
  character1Id: string;
  character2Id: string;
  type: string;
  strength: number;
  interactions: Array<{
    scene: number;
    description: string;
    type: string;
    sentiment: number;
  }>;
  development: {
    arc: string;
    stages: Array<{
      scene: number;
      description: string;
      type: string;
    }>;
    tension: number;
    resolution: string | null;
  };
  themes: Array<{
    name: string;
    strength: number;
  }>;
  confidence: ConfidenceLevel;
}

export interface Interaction {
  sourceId: string;
  targetId: string;
  context: string;
  sentiment: number;
  confidence: number;
  timestamp: number;
}

export interface RelationshipAnalysisResult {
  relationships: AnalyzedRelationship[];
  graph: RelationshipGraph;
  metrics: RelationshipMetrics;
}

export interface RelationshipGraph {
  nodes: string[];
  edges: Array<{
    source: string;
    target: string;
    weight: number;
  }>;
  timestamp: number;
}

export interface RelationshipMetrics {
  averageSentiment: number;
  averageStrength: number;
  sentimentVariance: number;
  strengthVariance: number;
  relationshipTypes: Record<RelationshipType, number>;
  timestamp: number;
}

export interface NetworkMetrics {
  centrality: any; // TODO: Define specific centrality metrics
  clustering: number;
  density: number;
  timestamp: number;
}

export interface AnalysisMetrics extends RelationshipMetrics {
  processingTime: number;
  textLength: number;
  characterCount: number;
  relationshipCount: number;
}

export enum RelationshipType {
  ALLY = 'ally',
  ANTAGONIST = 'antagonist',
  MENTOR = 'mentor',
  STUDENT = 'student',
  ROMANTIC = 'romantic',
  FAMILY = 'family',
  PROFESSIONAL = 'professional',
  RIVAL = 'rival',
  NEUTRAL = 'neutral',
}

export interface Theme {
  id: string;
  name: string;
  weight: number;
  sentiment: number;
  category?: string;
}

export interface ThemeConnection {
  sourceId: string;
  targetId: string;
  strength: number;
  context: string;
}

// Error Types
export class CharacterDetectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CharacterDetectionError';
  }
}

export class RelationshipAnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RelationshipAnalysisError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// NLP Types
export interface NamedEntity {
  text: string;
  type: string;
  startIndex: number;
  endIndex: number;
  confidence: number;
  context?: string;
}

export interface KeyPhrase {
  text: string;
  confidence: number;
}

export interface SentimentResult {
  text: string;
  score: number;
}

export interface ClassificationResult {
  category: string;
  confidence: number;
}

export interface ClassificationOptions {
  categories: string[];
}

export interface AnalyzedElement {
  id: string;
  type: string;
  name: string;
  description?: string;
  confidence: number;
  metadata: {
    detectionMethod: string;
    processingTimeMs: number;
    version: string;
  };
}

export interface AnalysisRequest {
  text: string;
  options?: {
    minConfidence?: number;
    maxCharacters?: number;
    focusCharacters?: string[];
    includeDialogue?: boolean;
    includeActions?: boolean;
    includeDescriptions?: boolean;
  };
}

export interface AnalysisResponse {
  analysis: DramaticaAnalysis;
  progress: AnalysisProgress;
  error?: AnalysisError;
}

export interface AnalysisError {
  code: string;
  message: string;
  details?: unknown;
  timestamp: string;
}

export interface Character {
  id: string;
  name: string;
  description?: string;
  type: 'character';
  confidence: number;
  archetype?: string;
  traits?: CharacterTrait[];
  mentions?: Mention[];
  attributes: Record<string, unknown>;
  metadata: {
    detectionMethod: string;
    processingTimeMs: number;
    version: string;
  };
}

export interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  strength: number;
  description?: string;
}

export type ConfidenceLevel = number;

export interface AnalyzedCharacter {
  id: string;
  name: string;
  archetype: string;
  traits: CharacterTrait[];
  mentions: Mention[];
  confidence: ConfidenceLevel;
  development: {
    arc: string;
    growthPoints: Array<{
      scene: number;
      description: string;
    }>;
    conflicts: Array<{
      scene: number;
      description: string;
    }>;
    relationships: Array<{
      targetName: string;
      type: string;
      strength: number;
    }>;
  };
  motivation: string;
  methodology: string;
  evaluationMethod: string;
  purpose: string;
  throughline: string;
}

export interface StoryStructure {
  acts: Array<{
    name: string;
    scenes: Array<{
      summary: string;
      characters: string[];
      location: string;
      timeframe: string;
      significance: number;
      themes: string[];
    }>;
    themes: string[];
    plotPoints: Array<{
      type: string;
      description: string;
      act: number;
      confidence: ConfidenceLevel;
    }>;
    throughlines: Throughline[];
  }>;
  throughlines: Throughline[];
  plotPoints: Array<{
    type: string;
    description: string;
    act: number;
    confidence: ConfidenceLevel;
  }>;
  dramaticElements: DramaticElement[];
  analysis: {
    pacing: number;
    tension: number;
    coherence: number;
    thematicStrength: number;
  };
}

export interface ThematicElement {
  name: string;
  variations: string[];
  confidence: ConfidenceLevel;
  contexts: string[];
  relatedCharacterIds: string[];
  throughlines: string[];
  type: 'central' | 'supporting' | 'background';
  impact: number;
}

export interface DramaticElement {
  type: 'goal' | 'requirement' | 'consequence' | 'cost' | 'dividend' | 'prerequisite';
  description: string;
  confidence: ConfidenceLevel;
  context: string[];
}

export interface Throughline {
  type: string;
  description: string;
  act: number;
  confidence: ConfidenceLevel;
  category: 'main' | 'influence' | 'subplot' | 'theme';
  impact: number;
}

export interface CentralityMetrics {
  // Degree Centrality - measures the number of direct connections
  degree: {
    in: number; // Number of incoming connections
    out: number; // Number of outgoing connections
    total: number; // Total connections
  };

  // Betweenness Centrality - measures bridge/intermediary role
  betweenness: {
    value: number; // Raw betweenness value
    normalized: number; // Normalized (0-1) value
    percentile: number; // Percentile rank
  };

  // Closeness Centrality - measures average distance to all other nodes
  closeness: {
    value: number; // Raw closeness value
    normalized: number; // Normalized (0-1) value
    percentile: number; // Percentile rank
  };

  // Eigenvector Centrality - measures influence considering connection quality
  eigenvector: {
    value: number; // Raw eigenvector value
    normalized: number; // Normalized (0-1) value
    percentile: number; // Percentile rank
  };

  // PageRank - measures importance considering connection importance
  pagerank: {
    value: number; // Raw PageRank value
    normalized: number; // Normalized (0-1) value
    percentile: number; // Percentile rank
  };

  // Clustering Coefficient - measures neighborhood connectivity
  clustering: {
    local: number; // Local clustering coefficient
    global: number; // Global clustering coefficient
  };
}

export interface CharacterNode {
  id: string;
  name: string;
  archetype: string;
  motivation: string;
  methodology: string;
  evaluationStyle: string;
  problemSolvingStyle: string;
  centrality: CentralityMetrics;
  relationships: Relationship[];
}

export interface Relationship {
  source: string;
  target: string;
  type: RelationshipType;
  strength: number;
  dynamics: RelationshipDynamics;
}

export interface RelationshipDynamics {
  trust: number;
  conflict: number;
  power: number;
  intimacy: number;
  development: number;
}

// Core Dramatica Types
export type DramaticaDomain = 'Mind' | 'Universe' | 'Physics' | 'Psychology';

export interface DramaticElement {
  type: string;
  value: string;
}

export interface Quad {
  type: string;
  values: string[];
}

// Character Elements
export interface CharacterElement extends DramaticElement {
  type: 'motivation' | 'methodology' | 'evaluation' | 'purpose';
}

// Plot Elements
export interface PlotElement extends DramaticElement {
  type: 'goal' | 'requirement' | 'consequence' | 'cost';
}

// Theme Elements
export interface ThemeElement extends DramaticElement {
  type: 'issue' | 'counterpoint' | 'problem' | 'solution';
}

// Domain Elements
export interface DomainElement extends DramaticElement {
  type: DramaticaDomain;
  context: string;
}

// Pattern Types
export interface DramaticaPattern {
  type: string;
  elements: DramaticElement[];
  strength: number;
  context: string;
}

// Analysis Types
export interface DramaticaContext {
  domain: DramaticaDomain;
  throughline: string;
  character?: string;
  relationship?: string;
}

export interface DramaticaEvidence {
  text: string;
  element: DramaticElement;
  context: string;
  confidence: number;
}

export interface DramaticaAnalysisResult {
  elements: DramaticElement[];
  patterns: DramaticaPattern[];
  evidence: DramaticaEvidence[];
  confidence: number;
}
