export type PlotPointType =
  | 'INCITING_INCIDENT'
  | 'PLOT_POINT'
  | 'PINCH_POINT'
  | 'MIDPOINT'
  | 'CLIMAX'
  | 'RESOLUTION'
  | 'SETUP'
  | 'CONFLICT'
  | 'RISING_ACTION'
  | 'FALLING_ACTION';

export interface PlotPoint {
  id: string;
  title: string;
  description: string;
  chapter: number;
  type: PlotPointType;
  impact?: 'major' | 'minor';
  characters?: string[];
  location?: string;
  timeframe?: string;
  sequence?: number;
  subplots?: string[];
  notes?: string;
  status?: 'draft' | 'revised' | 'final';
  createdAt: string;
  updatedAt: string;
}

export interface Throughline {
  id: string;
  name: string;
  description: string;
  relatedCharacters: string[];
}

export interface DramaticElement {
  id: string;
  type: 'conflict' | 'resolution' | 'twist';
  description: string;
}

export interface PlotAnalysisResult {
  pacing: number;
  tension: number;
  coherence: number;
  thematicStrength: number;
  suggestions?: string[];
  strengths?: string[];
  weaknesses?: string[];
}

export interface PlotStructure {
  id: string;
  title: string;
  acts: Array<{
    name: string;
    scenes: Array<{
      summary: string;
      characters: string[];
      location: string;
      timeframe: string;
      significance: number;
      themes: string[];
    }>;
    themes: string[];
    plotPoints: PlotPoint[];
    throughlines: Throughline[];
  }>;
  throughlines: Throughline[];
  plotPoints: PlotPoint[];
  dramaticElements: DramaticElement[];
  analysis: PlotAnalysisResult;
}

export interface PlotAnalysisState {
  loading: boolean;
  error: string | null;
  analysis: PlotAnalysisResult | null;
}

export type PlotAnalysisAction =
  | { type: 'START_ANALYSIS' }
  | { type: 'ANALYSIS_SUCCESS'; payload: PlotAnalysisResult }
  | { type: 'ANALYSIS_ERROR'; payload: string };

export interface PlotOutlineProps {
  initialStructure?: PlotStructure;
  onSave?: (structure: PlotStructure) => void;
  className?: string;
}
