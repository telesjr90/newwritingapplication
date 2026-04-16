// Core Types
export type ThroughlineType = 'overall' | 'main' | 'impact' | 'relationship' | 'internal';

export interface ThroughlinePoint {
  id: string;
  title: string;
  description: string;
  position: number; // 0-1 representing progress through the story
  type: ThroughlineType;
  connections: string[]; // IDs of connected points
  characters: string[]; // Character IDs involved
}

export interface Throughline {
  id: string;
  type: ThroughlineType;
  title: string;
  description: string;
  points: ThroughlinePoint[];
  characters: string[]; // Character IDs involved
}

// Dramatica-specific Types
export interface ThroughlineCharacter {
  id: string;
  name: string;
  archetype: string;
  motivation: DramaticaElement;
  methodology: DramaticaElement;
  evaluation: DramaticaElement;
  purpose: DramaticaElement;
}

export interface ThroughlinePlot {
  id: string;
  act: number;
  signpost: DramaticaElement;
  journey: {
    from: DramaticaElement;
    to: DramaticaElement;
    catalyst: DramaticaElement;
  };
}

export interface ThroughlineTheme {
  id: string;
  issue: DramaticaElement;
  counterpoint: DramaticaElement;
  problem: DramaticaElement;
  solution: DramaticaElement;
  quad: Quad;
}

// Analysis Types
export interface ThroughlineAnalysis {
  arcs: NarrativeArc[];
  globalThemes: Theme[];
  plotAnalysis?: PlotAnalysis;
  symbolismAnalysis?: SymbolismAnalysis;
  narrativeVoice?: NarrativeVoiceAnalysis;
  version: string;
  lastUpdated: number;
  metadata: Record<string, unknown>;
}

export interface DramaticaAnalysis {
  character: ThroughlineCharacter;
  plot: ThroughlinePlot[];
  theme: ThroughlineTheme;
  confidence: number;
  evidence: {
    text: string;
    element: DramaticaElement;
    context: string;
  }[];
}

// Visualization Types
export interface VisualizationOptions {
  timelineLayout: 'linear' | 'branching' | 'circular';
  showEmotionalArcs: boolean;
  showThemeOverlays: boolean;
  showCharacterPaths: boolean;
  showConflicts: boolean;
  detailLevel: 'high' | 'medium' | 'low';
  colorScheme: 'default' | 'high-contrast' | 'print';
}

export interface TimelineLayout {
  nodes: TimelineNode[];
  edges: TimelineEdge[];
  lanes: TimelineLane[];
}

export interface TimelineNode {
  id: string;
  x: number;
  y: number;
  type: 'story_point' | 'milestone' | 'branch_point';
  data: StoryPoint | null;
  visual: {
    size: number;
    color: string;
    icon?: string;
    label: string;
  };
}

export interface TimelineEdge {
  id: string;
  source: string;
  target: string;
  type: 'main' | 'subplot' | 'influence';
  data: {
    strength: number;
    direction: 'forward' | 'backward' | 'bidirectional';
  };
  visual: {
    width: number;
    color: string;
    pattern?: 'solid' | 'dashed' | 'dotted';
  };
}

export interface TimelineLane {
  id: string;
  type: 'character' | 'theme' | 'subplot';
  label: string;
  height: number;
  nodes: string[]; // Node IDs
}

// Story Types
export interface StoryPoint {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  type: 'scene' | 'event' | 'milestone';
  characters: string[];
  emotionalTone: EmotionalTone;
  themes: ThemeReference[];
  conflicts: ConflictReference[];
  dialogue?: DialogueSegment[];
}

export interface EmotionalTone {
  primary: Emotion;
  secondary?: Emotion;
  intensity: number; // 0-1 scale
  valence: number; // -1 to 1 scale (negative to positive)
  arousal: number; // 0-1 scale (calm to excited)
}

export interface Emotion {
  name: string;
  category: EmotionCategory;
  value: number; // 0-1 scale
}

export enum EmotionCategory {
  Joy = 'joy',
  Sadness = 'sadness',
  Anger = 'anger',
  Fear = 'fear',
  Surprise = 'surprise',
  Disgust = 'disgust',
  Trust = 'trust',
  Anticipation = 'anticipation',
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  parentId?: string;
  strength: number;
  occurrences: ThemeOccurrence[];
  relatedThemes: ThemeRelation[];
  development: ThemeDevelopment;
}

export interface ThemeOccurrence {
  storyPointId: string;
  strength: number;
  context: string;
  characters: string[];
}

export interface ThemeRelation {
  targetThemeId: string;
  type: 'supports' | 'conflicts' | 'parallels';
  strength: number;
}

export interface ThemeDevelopment {
  progression: ThemeProgressionPoint[];
  resolution?: string;
  impact: number; // -1 to 1 scale
}

export interface ThemeProgressionPoint {
  storyPointId: string;
  value: number;
  description: string;
}

export interface ThemeReference {
  themeId: string;
  strength: number;
  context: string;
}

// Conflict Types
export enum ConflictType {
  Internal = 'internal',
  Interpersonal = 'interpersonal',
  Societal = 'societal',
  Environmental = 'environmental',
}

export interface Conflict {
  id: string;
  type: ConflictType;
  description: string;
  parties: string[];
  stakes: string;
  intensity: number;
  resolution?: ConflictResolution;
  relatedThemes: string[];
}

export interface ConflictResolution {
  storyPointId: string;
  description: string;
  outcome: 'resolved' | 'unresolved' | 'transformed';
  impact: number; // -1 to 1 scale
}

export interface ConflictReference {
  conflictId: string;
  intensity: number;
  development: string;
}

// Narrative Types
export interface NarrativeArc {
  id: string;
  title: string;
  description: string;
  type: ArcType;
  storyPoints: StoryPoint[];
  characters: string[];
  themes: Theme[];
  conflicts: Conflict[];
  emotionalProgression: EmotionalProgressionPoint[];
  subplots: SubplotReference[];
}

export type ArcType = 'main_plot' | 'subplot' | 'character_arc' | 'theme_arc';

export interface EmotionalProgressionPoint {
  storyPointId: string;
  emotion: EmotionalTone;
  characters: Map<string, EmotionalTone>;
}

export interface SubplotReference {
  arcId: string;
  type: 'parallel' | 'intersecting' | 'nested';
  connectionPoints: string[];
}

// Analysis Update Types
export interface AnalysisUpdate {
  type: 'add' | 'update' | 'delete';
  target: 'arc' | 'theme' | 'conflict' | 'story_point';
  id: string;
  data: Record<string, unknown>;
  timestamp: number;
}

// Pattern Analysis Types
export interface PatternImpact {
  id: string;
  strength: number;
  type: string;
  description: string;
}

export interface ThroughlinePattern {
  id: string;
  type: string;
  elements: string[];
  strength: number;
}

export interface PatternProgression {
  points: Array<{
    position: number;
    strength: number;
    context: string;
  }>;
  trend: 'increasing' | 'decreasing' | 'stable' | 'fluctuating';
}

// Import from dramatica types
import type { DramaticaElement, Quad } from '@/types/dramatica';
