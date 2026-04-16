export interface Theme {
  id: string;
  name: string;
  description: string;
  occurrences: number;
  strength: number; // 0-1 scale
  relatedThemes: string[]; // IDs of related themes
  examples: ThemeExample[];
}

export interface ThemeExample {
  text: string;
  location: {
    chapter: number;
    paragraph: number;
    offset: number;
  };
  context: string;
}

export interface Character {
  id: string;
  name: string;
  role: 'protagonist' | 'antagonist' | 'supporting' | 'minor';
  description: string;
  traits: CharacterTrait[];
  relationships: CharacterRelationship[];
  arc: CharacterArc;
  appearances: CharacterAppearance[];
}

export interface CharacterTrait {
  name: string;
  strength: number; // 0-1 scale
  evidence: string[];
}

export interface CharacterRelationship {
  characterId: string;
  type: string;
  strength: number; // 0-1 scale
  dynamics: string[];
  evolution: Array<{
    chapter: number;
    change: string;
    impact: number; // -1 to 1 scale
  }>;
}

export interface CharacterArc {
  type: 'positive' | 'negative' | 'flat' | 'circular';
  stages: Array<{
    chapter: number;
    description: string;
    impact: number; // -1 to 1 scale
  }>;
  resolution: string;
}

export interface CharacterAppearance {
  chapter: number;
  scenes: number;
  significance: number; // 0-1 scale
  interactions: string[]; // Character IDs
}

export interface LiteraryDevice {
  id: string;
  type: 'metaphor' | 'simile' | 'personification' | 'imagery' | 'symbolism' | 'other';
  text: string;
  explanation: string;
  impact: string;
  location: {
    chapter: number;
    paragraph: number;
    offset: number;
  };
  relatedThemes: string[]; // Theme IDs
  relatedCharacters: string[]; // Character IDs
}

export interface TextStatistics {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  averageWordLength: number;
  averageSentenceLength: number;
  averageParagraphLength: number;
  readabilityScore: number;
  vocabularyDiversity: number;
  emotionalTone: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

export interface ProjectAnalysisData {
  themes: Theme[];
  characters: Character[];
  literaryDevices: LiteraryDevice[];
  statistics: TextStatistics;
  lastUpdated: Date;
}

export interface ProjectAnalysisProps {
  projectId: string;
  initialData?: ProjectAnalysisData;
  onThemeClick?: (themeId: string) => void;
  onCharacterClick?: (characterId: string) => void;
  onDeviceClick?: (deviceId: string) => void;
  onAnalysisComplete?: (data: ProjectAnalysisData) => void;
  className?: string;
}

export interface AnalysisState {
  data: ProjectAnalysisData | null;
  loading: boolean;
  error: Error | null;
  selectedTheme: string | null;
  selectedCharacter: string | null;
  selectedDevice: string | null;
  analysisProgress: number;
}

export interface AnalysisFilters {
  themeStrength: number;
  characterRole: string[];
  deviceTypes: string[];
  timeRange: [Date, Date] | null;
}

export type AnalysisView = 'themes' | 'characters' | 'devices' | 'statistics';
