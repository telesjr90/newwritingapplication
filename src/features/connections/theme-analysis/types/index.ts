export interface ThemePoint {
  index: number;
  strength: number;
  context: string;
}

export interface ThemeProgression {
  theme: string;
  arc: 'rising' | 'falling' | 'fluctuating' | 'stable';
  progression: ThemePoint[];
}

export interface ThemeDistribution {
  name: string;
  count: number;
}

export interface Theme {
  id: string;
  name: string;
  strength: number;
  timeline: number[];
  color?: string;
  occurrences: Array<{
    line: number;
    context: string;
  }>;
  relatedThemes: string[];
}

export interface ThemeOccurrence {
  timestamp: number;
  intensity: number;
  context: string;
  relatedElements: {
    characters: string[];
    locations: string[];
    events: string[];
  };
}

export interface ThemeRelationship {
  themeId: string;
  strength: number;
  type: 'reinforcing' | 'contrasting' | 'complementary';
}

export interface ThemeAnalysis {
  progressions: ThemeProgression[];
}

export interface CognitiveMetric {
  id: string;
  name: string;
  value: number;
  trend: number;
  category: 'attention' | 'memory' | 'processing' | 'reasoning';
}

export interface AnalysisState {
  metrics: CognitiveMetric[];
  isAnalyzing: boolean;
  lastUpdateTime: number;
  updateQueue: Array<{
    metricId: string;
    value: number;
  }>;
}

export interface ThemeAnalysisProps {
  themes: ThemeDistribution[];
  onThemeClick?: (theme: string) => void;
}

export interface ThemeListProps {
  themes: Theme[];
  onThemeClick: (themeId: string) => void;
  selectedThemeId?: string;
}

export interface ThemeStrengthChartProps {
  themes: Theme[];
}

export interface ThemeAnalysisPanelProps {
  documentId: string;
  content: string;
}

export interface ThemeVisualizationProps {
  themes: Theme[];
  width?: number;
  height?: number;
  selectedThemeId?: string;
  onThemeClick?: (theme: Theme) => void;
  onOccurrenceClick?: (theme: Theme, occurrence: ThemeOccurrence) => void;
  showRelationships?: boolean;
  timeRange?: [number, number];
}
