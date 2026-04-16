export interface StoryStructure {
  acts: Act[];
  dramaticElements: DramaticElement[];
  throughlines: Record<string, unknown>;
  plotPoints: PlotPoint[];
  analysis: {
    coherence: number;
    pacing: number;
    tension: number;
    thematicStrength: number;
  };
}

export interface Act {
  number: number;
  name: string;
  description: string;
  scenes: Scene[];
}

export interface Scene {
  id: string;
  name: string;
  description: string;
  summary: string;
  characters: string[];
  location: string;
  timeframe: string;
  significance: number;
  themes: string[];
  plotPoints: PlotPoint[];
}

export interface PlotPoint {
  type: string;
  description: string;
  impact: number;
}

export interface DramaticElement {
  type:
    | 'goal'
    | 'requirement'
    | 'consequence'
    | 'cost'
    | 'dividend'
    | 'prerequisite';
  description: string;
}
