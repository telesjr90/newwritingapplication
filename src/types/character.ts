export type RelationType =
  | 'friend'
  | 'enemy'
  | 'family'
  | 'colleague'
  | 'romantic'
  | 'mentor'
  | 'rival';

export interface TextEvidence {
  text: string;
  sourceId: string;
  location: {
    start: number;
    end: number;
  };
  confidence: number;
}

export interface SceneContext {
  sceneId: string;
  timestamp: number;
  importance: number;
  summary: string;
}

export interface TraitDevelopment {
  startValue: number;
  endValue: number;
  milestones: Array<{
    value: number;
    timestamp: number;
    sceneId: string;
    description: string;
  }>;
}

export interface DialogueContext {
  mood: string;
  setting: string;
  participants: string[];
  topic: string;
}

export interface SpeakingStyle {
  formality: number;
  emotionality: number;
  vocabulary: string[];
  commonPhrases: string[];
}

export interface Interaction {
  timestamp: number;
  sceneId: string;
  type: string;
  description: string;
  sentiment: number;
  impact: number;
}

export interface RelationshipEvolution {
  stages: Array<{
    timestamp: number;
    strength: number;
    description: string;
    catalystEvent?: string;
  }>;
  trend: 'improving' | 'deteriorating' | 'stable' | 'fluctuating';
}

export interface Conflict {
  id: string;
  type: string;
  description: string;
  intensity: number;
  resolution?: {
    resolved: boolean;
    description: string;
    impact: number;
  };
}

export interface CharacterArc {
  stages: Array<{
    name: string;
    description: string;
    startTimestamp: number;
    endTimestamp: number;
    goals: string[];
    obstacles: string[];
  }>;
  currentStage: number;
  completionPercentage: number;
  startingPoint: string;
  endingPoint: string;
  progression: string[];
}

export interface BehaviorPattern {
  name: string;
  frequency: number;
  triggers: string[];
  consequences: string[];
  consistency: number;
}

export interface Character {
  id: string;
  name: string;
  role: CharacterRole;
  attributes: Map<string, any>;
  relationships: Relationship[];
  traits: CharacterTrait[];
  dialoguePatterns: DialoguePattern[];
  behavioralPatterns: BehaviorPattern[];
  arc: CharacterArc;
  createdAt: number;
  updatedAt: number;
}

export interface Relationship {
  targetId: string;
  type: RelationType;
  strength: number; // 0-1 scale
  attributes: Map<string, any>;
  interactions: Interaction[];
  evolution: RelationshipEvolution;
  conflicts: Conflict[];
  description: string;
}

export interface CharacterTrait {
  name: string;
  value: number;
  evidence: TextEvidence[];
  development: TraitDevelopment;
  context: SceneContext[];
  confidence: number; // 0-1 scale
}

export interface DialoguePattern {
  pattern: string;
  frequency: number;
  context: DialogueContext;
  style: SpeakingStyle;
  relationships: string[]; // Character IDs
}

// Character Analysis Types
export type CharacterRole = 'protagonist' | 'antagonist' | 'supporting';

export interface CharacterAnalysis {
  name: string;
  mentions: number;
  importance: number;
  traits: string[];
  relationships: CharacterRelationship[];
  firstAppearance: number;
  lastAppearance: number;
}

export interface CharacterRelationship {
  source: string;
  target: string;
  strength: number;
  type: string;
  interactions: number;
}

export interface RelationshipAnalysis {
  source: string;
  target: string;
  type: RelationType;
  strength: number;
  interactions: Interaction[];
  evolution: RelationshipEvolution;
  conflicts: Conflict[];
}
