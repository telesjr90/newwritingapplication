// Core analysis types
export interface AnalysisResult {
  characters: Character[];
  scenes: Scene[];
  themes: Theme[];
  relationships: RelationshipMap;
  emotions: EmotionAnalysis;
  metadata: AnalysisMetadata;
}

export interface AnalysisMetadata {
  analyzedAt: Date;
  engineVersion: string;
  confidenceScores: {
    characters: number;
    relationships: number;
    themes: number;
    emotions: number;
  };
}

export interface Character {
  id: string;
  name: string;
  type: CharacterType;
  traits: CharacterTrait[];
  relationships: Relationship[];
  arc: CharacterArc;
  confidence: number;
}

export interface Scene {
  id: string;
  startIndex: number;
  endIndex: number;
  type: SceneType;
  characters: string[]; // Character IDs
  emotions: EmotionIntensity[];
  themes: string[]; // Theme IDs
  confidence: number;
}

export interface Theme {
  id: string;
  name: string;
  strength: number;
  occurrences: ThemeOccurrence[];
  relatedThemes: string[]; // Theme IDs
  confidence: number;
}

export interface RelationshipMap {
  [characterId: string]: {
    [targetId: string]: Relationship;
  };
}

export interface Relationship {
  type: RelationshipType;
  strength: number;
  dynamics: RelationshipDynamics;
  confidence: number;
}

export interface EmotionAnalysis {
  overall: EmotionArc;
  characterEmotions: {
    [characterId: string]: EmotionArc;
  };
  sceneEmotions: {
    [sceneId: string]: EmotionIntensity[];
  };
}

// Enums and specific types
export enum CharacterType {
  Protagonist = 'protagonist',
  Antagonist = 'antagonist',
  Supporting = 'supporting',
  Minor = 'minor',
}

export enum SceneType {
  Action = 'action',
  Dialogue = 'dialogue',
  Description = 'description',
  Transition = 'transition',
}

export enum RelationshipType {
  Friend = 'friend',
  Enemy = 'enemy',
  Family = 'family',
  Colleague = 'colleague',
  Romantic = 'romantic',
  Mentor = 'mentor',
  Rival = 'rival',
}

export interface CharacterTrait {
  category: 'personality' | 'physical' | 'behavioral';
  name: string;
  value: number; // 0-1 scale
  confidence: number;
}

export interface CharacterArc {
  stage: string;
  progression: number; // 0-1 scale
  emotionalState: string;
  motivation: string;
  confidence: number;
}

export interface RelationshipDynamics {
  trust: number;
  conflict: number;
  power: number;
  intimacy: number;
  development: number;
}

export interface EmotionArc {
  progression: EmotionIntensity[];
  dominant: string;
  variance: number;
}

export interface EmotionIntensity {
  emotion: string;
  intensity: number;
  confidence: number;
}

export interface ThemeOccurrence {
  sceneId: string;
  strength: number;
  context: string;
}
