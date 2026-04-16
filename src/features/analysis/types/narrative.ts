import { AnalysisType, BaseAnalysisResult } from '@/features/analysis/types/index';

export interface PlotPoint {
  id: string;
  chapter: number;
  type:
    | 'setup'
    | 'inciting_incident'
    | 'rising_action'
    | 'climax'
    | 'falling_action'
    | 'resolution';
  description: string;
  significance: number;
  characters: string[];
  themes: string[];
}

export interface StoryArc {
  id: string;
  name: string;
  type: 'main' | 'subplot';
  plotPoints: PlotPoint[];
  resolution: {
    status: 'resolved' | 'unresolved' | 'partial';
    description: string;
    outcome?: string;
  };
}

export interface Conflict {
  id: string;
  type: 'internal' | 'external' | 'interpersonal';
  description: string;
  parties: string[];
  intensity: number;
  resolution?: {
    chapter: number;
    description: string;
    impact: number;
  };
}

export interface Pacing {
  chapter: number;
  tempo: number; // 0-1 scale
  tension: number; // 0-1 scale
  events: string[];
}

export interface NarrativeMetrics {
  coherence: number;
  engagement: number;
  complexity: number;
  consistency: number;
  pacing: {
    overall: number;
    byChapter: Pacing[];
  };
}

export interface NarrativeAnalysisResult extends BaseAnalysisResult {
  type: AnalysisType.Narrative;
  plotPoints: PlotPoint[];
  storyArcs: StoryArc[];
  conflicts: Conflict[];
  metrics: NarrativeMetrics;
}

/**
 * Chart point interface for visualization
 * @interface ChartPoint
 * @property {number} chapter - The chapter number where the plot point occurs
 * @property {number} significance - The significance value of the plot point (0-1)
 * @property {string} type - The type of plot point (e.g., setup, climax)
 * @property {string} description - A description of the plot point
 */
export interface ChartPoint {
  chapter: number;
  significance: number;
  type: string;
  description: string;
}
