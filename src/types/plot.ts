export interface PlotPoint {
  id: string;
  title: string;
  description: string;
  position: number; // 0-100 representing story progress
  impact: number; // 1-5 representing significance
  characterConnections: Array<{
    characterId: string;
    impact: number; // -5 to 5 representing positive/negative impact
    description: string;
  }>;
  type: 'major' | 'minor' | 'background';
}

export interface CharacterPlotConnection {
  plotPointId: string;
  characterId: string;
  impact: number;
  description: string;
} 