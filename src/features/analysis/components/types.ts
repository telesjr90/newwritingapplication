import { AnalysisResult } from '@/features/analysis/components/utils/analysis/types';

export interface FeedbackPanelProps {
  text: string;
  analysisResult: AnalysisResult;
}

// Core Types
export interface Character {
  id: string;
  name: string;
  mentions: number;
  sentiment: number;
  relationships: Array<{
    characterId: string;
    strength: number;
    context: string;
  }>;
  traits: string[];
  lastMention: {
    line: number;
    context: string;
  };
}

export interface Theme {
  id: string;
  name: string;
  strength: number;
  occurrences: Array<{
    line: number;
    context: string;
    sentiment: number;
  }>;
  relatedThemes: string[];
}

export interface PlotPoint {
  id: string;
  type: 'scene' | 'chapter' | 'event';
  title: string;
  startLine: number;
  endLine: number;
  characters: string[];
  themes: string[];
  summary: string;
  tension: number;
  position: number;
}

export interface PlotStructureData {
  points: PlotPoint[];
  arcs: {
    tension: number[];
    emotion: number[];
  };
}

// Component Props
export interface AnalysisPanelProps {
  isVisible: boolean;
  onClose: () => void;
  className?: string;
}

export interface CharacterListProps {
  characters: Character[];
  onCharacterClick: (characterId: string) => void;
  selectedCharacterId?: string;
}

export interface ThemeAnalysisProps {
  themes: Theme[];
}

export interface PlotStructureProps {
  structure: PlotStructureData;
}

// Analysis State
export interface AnalysisState {
  selectedTab: 'characters' | 'themes' | 'plot';
  selectedCharacterId?: string;
  selectedThemeId?: string;
  selectedPlotPointId?: string;
  lastUpdate: number;
  isLoading: boolean;
  error?: string;
}

export interface AnalysisUpdate {
  characters: Character[];
  themes: Theme[];
  plotPoints: PlotPoint[];
  updateTimestamp: number;
  performance: {
    analysisTime: number;
    memoryUsage: number;
  };
}
