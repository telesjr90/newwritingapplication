export interface Character {
  id: string;
  name: string;
  description: string;
  role: 'protagonist' | 'antagonist' | 'supporting' | 'minor';
  arc: CharacterArc[];
  relationships: CharacterRelationship[];
  traits: CharacterTrait[];
  goals: CharacterGoal[];
  background: string;
  conflicts: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CharacterArc {
  timestamp: number;
  emotionalState: number; // -1 to 1
  motivation: string;
  conflict: string;
  status: 'active' | 'completed' | 'failed' | 'abandoned';
}

export interface CharacterRelationship {
  characterId: string;
  type: 'ally' | 'enemy' | 'neutral';
  strength: number; // -1 to 1
  description: string;
}

export interface CharacterTrait {
  name: string;
  value: number; // 0 to 1
  evolution: TraitEvolution[];
}

export interface TraitEvolution {
  timestamp: number;
  value: number;
}

export interface CharacterGoal {
  id: string;
  description: string;
  progress: number; // 0 to 1
  status: 'active' | 'completed' | 'failed' | 'abandoned';
}

export interface CharacterFilters {
  roles: ('protagonist' | 'antagonist' | 'supporting' | 'minor')[];
  searchQuery: string;
  sortBy: 'name' | 'role' | 'created' | 'updated';
  sortDirection: 'asc' | 'desc';
}

export interface CharacterState {
  characters: Character[];
  selectedCharacterId: string | null;
  relationships: Record<string, CharacterRelationship[]>;
  arcs: Record<string, CharacterArc[]>;
  filters: CharacterFilters;
  loading: boolean;
  error: string | null;
}

export type CharacterUpdatePayload = Partial<Character>;

export interface CharacterVisualizationOptions {
  showRelationships: boolean;
  showTraits: boolean;
  showGoals: boolean;
  timeRange: [number, number];
}
