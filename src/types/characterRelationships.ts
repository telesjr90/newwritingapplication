export interface Character {
  id: string;
  name: string;
  description: string;
  attributes: Map<string, any>;
  traits: CharacterTrait[];
  arc: CharacterArc;
  position?: { x: number; y: number }; // For graph layout
}

export interface CharacterTrait {
  name: string;
  value: number; // 0-1 scale
  evidence: TextEvidence[];
  development: TraitDevelopment;
}

export interface TextEvidence {
  text: string;
  location: string; // Reference to source text
  confidence: number;
}

export interface TraitDevelopment {
  startValue: number;
  endValue: number;
  milestones: TraitMilestone[];
}

export interface TraitMilestone {
  value: number;
  timestamp: number;
  description: string;
}

export interface CharacterArc {
  stages: ArcStage[];
  currentStage: number;
  progression: number; // 0-1 scale
}

export interface ArcStage {
  name: string;
  description: string;
  goals: string[];
  conflicts: string[];
}

export interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: RelationType;
  strength: number; // 0-1 scale
  attributes: Map<string, any>;
  dynamics: RelationshipDynamic[];
  conflicts: Conflict[];
}

export enum RelationType {
  Friend = 'friend',
  Enemy = 'enemy',
  Family = 'family',
  Mentor = 'mentor',
  Romantic = 'romantic',
  Professional = 'professional',
  Rival = 'rival',
  Other = 'other',
}

export interface RelationshipDynamic {
  type: string;
  intensity: number;
  timestamp: number;
  description: string;
}

export interface Conflict {
  id: string;
  type: string;
  description: string;
  intensity: number;
  resolution?: string;
  timestamp: number;
}

export interface CharacterRelationshipAnalysis {
  characters: Character[];
  relationships: Relationship[];
  version: string;
  lastUpdated: number;
}

export interface GraphLayout {
  nodes: NodeLayout[];
  edges: EdgeLayout[];
  groups: GroupLayout[];
}

export interface NodeLayout {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  label: string;
}

export interface EdgeLayout {
  id: string;
  source: string;
  target: string;
  width: number;
  color: string;
  label?: string;
}

export interface GroupLayout {
  id: string;
  members: string[];
  color: string;
  label: string;
}

export interface VisualizationOptions {
  layout: 'force' | 'hierarchical' | 'circular';
  grouping: boolean;
  labels: boolean;
  arrows: boolean;
  physics: boolean;
  theme: 'light' | 'dark' | 'high-contrast';
}

export interface InteractionState {
  selectedNode?: string;
  selectedEdge?: string;
  hoveredNode?: string;
  hoveredEdge?: string;
  zoom: number;
  pan: { x: number; y: number };
}

export interface EditHistory {
  operations: EditOperation[];
  currentIndex: number;
}

export interface EditOperation {
  type: 'add' | 'update' | 'delete';
  target: 'character' | 'relationship';
  id: string;
  before: any;
  after: any;
  timestamp: number;
}
