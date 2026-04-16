import { StoryStructure } from '@/features/plot';

export type PlotPointType = 'setup' | 'conflict' | 'rising-action' | 'climax' | 'resolution';

export interface PlotPoint {
  id: string;
  title: string;
  type: PlotPointType;
  description: string;
  chapter: string;
  characters: string[];
  goals: string[];
  obstacles: string[];
  outcome: string;
}

export interface Act {
  name: string;
  scenes: Scene[];
  themes: string[];
  plotPoints: PlotPoint[];
  throughlines: string[];
}

export interface Scene {
  summary: string;
  characters: string[];
  location: string;
  timeframe: string;
  significance: number;
  themes: string[];
}

export interface PlotAnalysis {
  pacing: number;
  tension: number;
  coherence: number;
  thematicStrength: number;
}

export interface PlotStructure extends StoryStructure {
  id: string;
  title: string;
  acts: Act[];
  throughlines: string[];
  plotPoints: PlotPoint[];
  dramaticElements: string[];
  analysis: PlotAnalysis;
}

export interface PlotOutlineProps {
  initialStructure?: PlotStructure;
  onSave?: (structure: PlotStructure) => void;
  className?: string;
}
