import { AnalysisType } from '@/features/analysis/types/index';

export type CharacterRole = 'protagonist' | 'antagonist' | 'supporting';

export interface Character {
  id: string;
  name: string;
  role: CharacterRole;
  traits: CharacterTrait[];
  appearances: {
    chapter: number;
    context: string;
    significance: number;
  }[];
  development: DevelopmentPoint[];
  relationships?: CharacterRelationship[];
  metrics: CharacterMetric[];
  trends?: Record<string, number>;
}

export interface CharacterTrait {
  id: string;
  name: string;
  category: string;
  value: number;
  strength: number;
  evidence: string[];
  description?: string;
}

export interface CharacterMetric {
  id: string;
  name: string;
  category: string;
  value: number;
  description?: string;
  details?: {
    source: string;
    context: string;
    confidence: number;
  };
}

export interface CharacterRelationship {
  id: string;
  targetId: string;
  type: string;
  strength: number;
  dynamics: RelationshipDynamic[];
  interactions: number;
  sentiment: number;
}

export interface CharacterArc {
  id: string;
  characterId: string;
  type: string;
  stages: ArcStage[];
  metrics: {
    complexity: number;
    consistency: number;
    impact: number;
  };
}

export interface ArcStage {
  id: string;
  name: string;
  description: string;
  position: number;
  events: string[];
  impact: number;
}

export interface DevelopmentPoint {
  chapter: number;
  description: string;
  impact: number;
  evidence?: string[];
}

export interface RelationshipDynamic {
  chapter: number;
  type: string;
  description: string;
  impact?: number;
}

export interface CharacterMetrics {
  screenTime: number;
  relationshipCount: number;
  developmentScore: number;
  consistency: number;
  complexity?: number;
}

export interface CharacterAnalysisResult {
  type: AnalysisType.Character;
  characters: Character[];
  relationships: CharacterRelationship[];
  arcs: CharacterArc[];
  metrics: CharacterMetrics;
}
