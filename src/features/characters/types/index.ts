export interface CharacterState {
  characters: Record<string, Character>;
  selectedCharacterId: string | null;
  relationships: Record<string, Relationship[]>;
  arcs: Record<string, CharacterArc[]>;
  filters: CharacterFilters;
  loading: boolean;
  error: string | null;
}

export interface Character {
  id: string;
  name: string;
  role: CharacterRole;
  description: string;
  traits: string[];
  goals: string[];
  conflicts: string[];
  background: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type CharacterRole =
  | 'protagonist'
  | 'antagonist'
  | 'supporting'
  | 'minor';

export interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: RelationType;
  description: string;
  strength: number; // 1-10
  dynamics: string[];
}

export type RelationType =
  | 'family'
  | 'friend'
  | 'ally'
  | 'enemy'
  | 'mentor'
  | 'student'
  | 'romantic'
  | 'professional';

export interface CharacterArc {
  id: string;
  characterId: string;
  name: string;
  description: string;
  stages: ArcStage[];
  startChapter: number;
  endChapter: number;
}

export interface ArcStage {
  id: string;
  name: string;
  description: string;
  chapter: number;
  completed: boolean;
}

export interface CharacterFilters {
  roles: CharacterRole[];
  searchQuery: string;
  sortBy: 'name' | 'role' | 'created' | 'updated';
  sortDirection: 'asc' | 'desc';
}

export interface CharacterProps {
  id?: string;
  onSave?: (character: Character) => void;
  onDelete?: (id: string) => void;
}

export interface CharacterFormProps extends CharacterProps {
  character?: Character;
  isLoading?: boolean;
  error?: string | null;
}

export interface CharacterListProps {
  characters: Character[];
  selectedId?: string;
  onSelect: (id: string) => void;
  filters: CharacterFilters;
  onFilterChange: (filters: Partial<CharacterFilters>) => void;
}

export interface RelationshipGraphProps {
  relationships: Relationship[];
  characters: Character[];
  onRelationshipClick?: (relationship: Relationship) => void;
  onCharacterClick?: (character: Character) => void;
}

export interface CharacterArcTimelineProps {
  arcs: CharacterArc[];
  onStageClick?: (stage: ArcStage) => void;
  onArcClick?: (arc: CharacterArc) => void;
}
