import { TextAnalysisMetrics } from '@/types/text-analysis';
import { ReactNode } from 'react';

// Core Analysis Types
export enum AnalysisStatus {
  IDLE = 'idle',
  ANALYZING = 'analyzing',
  COMPLETE = 'complete',
  ERROR = 'error',
}

export type AnalysisStage = 'initial' | 'standard' | 'deep';
export type AnalysisPriority = 'high' | 'medium' | 'low';

export interface AnalysisFeature {
  id: string;
  name: string;
  stage: AnalysisStage;
  priority: AnalysisPriority;
  timeout: number;
  dependencies?: string[];
}

export interface StageTimeouts {
  initial: number;
  standard: number;
  deep: number;
}

// Analysis Results
export interface BaseAnalysisResult {
  id: string;
  type: string;
  status: AnalysisStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AnalysisResult extends BaseAnalysisResult {
  metrics: TextAnalysisMetrics;
  story: {
    structure: StoryStructure[];
    themes: Theme[];
    characters: Character[];
  };
  connections: {
    relationships: CharacterRelationship[];
    arcs: CharacterArc[];
  };
  style: StyleAnalysis;
}

// Story Structure Types
export interface StoryStructure {
  id: string;
  title: string;
  acts: Act[];
  createdAt: string;
}

export interface Act {
  name: string;
  scenes: Scene[];
}

export interface Scene {
  name: string;
  description: string;
  characters: string[];
  tension: number;
  wordCount: number;
}

// Character Types
export interface Character {
  id: string;
  name: string;
  description: string;
  type: CharacterType;
  traits: string[];
  mentions: number;
  confidence?: number;
  relationships: CharacterRelationship[];
}

export type CharacterType = 'protagonist' | 'antagonist' | 'supporting';

export interface CharacterRelationship {
  source: string;
  target: string;
  type: RelationType;
  strength: number;
}

export type RelationType =
  | 'friend'
  | 'enemy'
  | 'family'
  | 'colleague'
  | 'romantic'
  | 'mentor'
  | 'rival';

export interface CharacterArc {
  startingState: string;
  endingState: string;
  progression: ArcProgression[];
}

export interface ArcProgression {
  chapter: number;
  state: string;
}

// Theme Types
export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  timeline: number[];
  color?: string;
  occurrences: ThemeOccurrence[];
  relatedThemes: string[];
  progression?: number[];
}

export interface ThemeOccurrence {
  chapter: number;
  strength: number;
  context: string;
  line: number;
}

// Style Analysis
export interface StyleAnalysis {
  tone: string;
  voice: string;
  pacing: number;
  readability: {
    score: number;
    level: string;
    suggestions: string[];
  };
  sentiment: {
    overall: number;
    variations: Array<{
      section: string;
      score: number;
    }>;
  };
}

// Analysis Progress
export interface AnalysisProgress {
  stage: AnalysisStage;
  progress: number;
  status: AnalysisStatus;
  currentFeature?: string;
  error?: string;
}

// Analysis State Management
export interface AnalysisState {
  currentAnalysis: AnalysisProgress | null;
  queue: AnalysisProgress[];
  history: AnalysisProgress[];
}

export enum AnalysisType {
  READABILITY = 'readability',
  SENTIMENT = 'sentiment',
  THEME = 'theme',
  STRUCTURE = 'structure',
  CHARACTER = 'character',
  PLOT = 'plot',
}

export interface AnalysisResult {
  id: string;
  timestamp: Date;
  metrics: AnalysisMetrics;
  components: {
    characters: Character[];
    themes: Theme[];
    relationships: Relationship[];
    beliefs: BeliefNode[];
  };
}

export interface AnalysisMetrics {
  readability: number;
  complexity: number;
  sentiment: number;
  coherence: number;
}

export interface Character {
  id: string;
  name: string;
  traits: Trait[];
  relationships: Relationship[];
  arc: CharacterArc;
  mentions: number;
}

export interface Theme {
  id: string;
  name: string;
  strength: number;
  occurrences: ThemeOccurrence[];
  relatedThemes: string[];
}

export interface Relationship {
  id: string;
  source: string;
  target: string;
  type: RelationType;
  strength: number;
  interactions: Interaction[];
}

export interface BeliefNode {
  id: string;
  belief: string;
  confidence: number;
  evidence: string[];
  relatedBeliefs: string[];
}

export interface Character {
  id: string;
  name: string;
  mentions: CharacterMention[];
  traits: Array<{
    category: string;
    value: string;
    evidence: string;
  }>;
}

export interface CharacterMention {
  location: number;
  context: string;
}

export interface Relationship {
  source: string;
  target: string;
  type: string;
  strength: number;
}

export interface UseCharacterAnalysisResult {
  characters: Character[];
  relationships: Relationship[];
  loading: boolean;
  error: Error | null;
}

export interface UseThemeAnalysisResult {
  themes: Theme[];
  error?: Error;
}

export interface UseStyleAnalysisResult {
  metrics: StyleMetrics;
  error?: Error;
}

export interface AnalysisProgress {
  status: AnalysisStatus;
  progress: number;
  message?: string;
  startTime?: number;
  endTime?: number;
  error?: string;
}

export interface BasicAnalysis {
  wordCount: number;
  readingTime: number;
  complexity: {
    sentences: number;
    avgWordLength: number;
    readabilityScore: number;
  };
  timestamp: number;
}

export interface Character {
  name: string;
  mentions: number;
  relationships: Array<{
    character: string;
    strength: number;
    type: string;
  }>;
  traits: string[];
  firstAppearance: number;
}

export interface Theme {
  name: string;
  strength: number;
  keywords: string[];
  occurrences: number[];
  relatedCharacters: string[];
}

export interface DetailedAnalysis extends BasicAnalysis {
  characters: Character[];
  themes: Theme[];
  sentiment: {
    overall: number;
    progression: Array<{
      position: number;
      value: number;
    }>;
  };
}

export interface CompleteAnalysis extends DetailedAnalysis {
  plotStructure: {
    scenes: Array<{
      start: number;
      end: number;
      type: string;
      characters: string[];
    }>;
    throughlines: string[];
    tension: {
      points: number[];
      peaks: number[];
      valleys: number[];
      average: number;
    };
    pacing: {
      overall: number;
      variations: number[];
    };
  };
  styleMetrics: {
    frequency: number;
    markers: Record<string, number>;
    examples: Array<{
      type: string;
      text: string;
      position: number;
    }>;
  };
  relationships: Array<{
    source: string;
    target: string;
    strength: number;
    type: string;
  }>;
}

export interface AnalysisTabConfig {
  id: string;
  label: string;
  icon?: ReactNode;
  content: ReactNode;
}

export interface AnalysisHeaderProps {
  title: string;
  onRefresh?: () => void;
  progress: AnalysisProgress;
}

export interface AnalysisTabsProps {
  tabs: AnalysisTabConfig[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export interface CharacterNode {
  id: string;
  name: string;
  group: string;
  size: number;
}

export interface CharacterLink {
  source: string;
  target: string;
  value: number;
  type: string;
}

export interface ThemeNode {
  id: string;
  name: string;
  weight: number;
  relatedThemes: string[];
}

export interface StyleMetric {
  category: string;
  value: number;
  benchmark: number;
  details: string[];
}

// Graph Types
export interface GraphNode {
  id: string;
  label: string;
  type: 'character' | 'belief' | 'theme' | 'protagonist' | 'antagonist' | 'supporting';
  data?: {
    description?: string;
    traits?: string[];
    relationships?: {
      [key: string]: {
        type: string;
        strength: number;
      };
    };
    [key: string]: any;
  };
  x?: number;
  y?: number;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  value: number;
  type: string;
  x?: number;
  y?: number;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

// Theme Analysis Types
export interface ThemeOccurrence {
  chapterId: string;
  chapterTitle: string;
  position: number;
  themes: {
    [key: string]: number;
  };
}

export interface ThemeProgressionData {
  occurrences: ThemeOccurrence[];
  themes: string[];
}

// Analysis Result Types
export interface CharacterAnalysisResult {
  characters: GraphNode[];
  relationships: GraphLink[];
  themes: {
    [key: string]: {
      strength: number;
      occurrences: number;
    };
  };
}

export interface ThemeAnalysisResult {
  themes: {
    [key: string]: {
      description: string;
      strength: number;
      relatedCharacters: string[];
      progression: {
        [chapterId: string]: number;
      };
    };
  };
}

export interface StoryAnalysisResult {
  characters: CharacterAnalysisResult;
  themes: ThemeAnalysisResult;
  metadata: {
    title: string;
    author: string;
    genre: string;
    wordCount: number;
    chapterCount: number;
    analysisDate: string;
  };
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  details?: {
    characterCount: number;
    themeCount: number;
    metricsPresent: number;
    averageConfidence: number;
  };
}

// Define types for the Dramatica analysis results

export interface AnalysisResult {
  id: string;
  timestamp: string;
  characters: Character[];
  themes: Theme[];
  beliefs: Belief[];
  metadata: AnalysisMetadata;
}

export interface AnalysisMetadata {
  contentLength: number;
  processedElements: number;
  analysisTime: number;
  confidence: number;
  version: string;
}

// Character types
export interface Character {
  id: string;
  name: string;
  description?: string;
  importance: number;
  dramaticaRole?: {
    archetype: string;
    function: string;
    throughline?: string;
  };
  traits: string[];
  arc?: CharacterArc;
  relationships: CharacterRelationship[];
}

export interface CharacterArc {
  startState: string;
  endState: string;
  transformation: string;
  key_moments: {
    description: string;
    location: string;
  }[];
}

export interface CharacterRelationship {
  target: string;
  targetId: string;
  type: string;
  strength: number;
  description?: string;
}

// Theme types
export interface Theme {
  id: string;
  name: string;
  description: string;
  prominence: number;
  category?: string;
  sentiment?: number;
  relatedThemes: RelatedTheme[];
  occurrences: ThemeOccurrence[];
  relationships?: ThemeRelationship[];
}

export interface RelatedTheme {
  id: string;
  name: string;
  strength: number;
}

export interface ThemeOccurrence {
  location: string;
  context: string;
  timestamp?: number;
  intensity?: number;
  relatedElements?: string[];
}

export interface ThemeRelationship {
  themeId: string;
  strength: number;
  type: string;
}

// Belief types
export interface Belief {
  id: string;
  statement: string;
  type: string;
  confidence: number;
  evidence: string[];
  impacts: string[];
  connections?: BeliefConnection[];
}

export interface BeliefConnection {
  targetId: string;
  type: string;
  strength: number;
  evidence?: string[];
}

// Analysis update types
export interface AnalysisUpdate {
  status: 'idle' | 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  partialResults?: Partial<AnalysisResult>;
}

export type LogCategory =
  | 'api'
  | 'hooks:useDramaticaAnalysis'
  | 'hooks:useDramaticaWebSocket'
  | 'services'
  | 'components'
  | 'utils';
