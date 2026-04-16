import { Character, Relationship } from '@/types/analysis';

// Network Visualization Types
export interface NetworkNode {
  id: string;
  name: string;
  type: string;
  importance: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

export interface NetworkLink {
  source: string;
  target: string;
  type: string;
  strength: number;
  value: number;
}

export interface NetworkData {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

// Timeline Visualization Types
export interface TimelineEvent {
  id: string;
  timestamp: number;
  type: string;
  description: string;
  importance: number;
  characterIds: string[];
  emotionalState?: number;
  metadata?: Record<string, any>;
}

export interface TimelineData {
  events: TimelineEvent[];
  timeRange: {
    start: number;
    end: number;
  };
}

export interface TimelineDataset {
  label: string;
  data: number[];
  borderColor: string;
  backgroundColor: string;
  tension: number;
  events?: TimelineEvent[];
}

export interface TimelineChartData {
  labels: string[];
  datasets: TimelineDataset[];
}

// Metrics Visualization Types
export interface CharacterMetric {
  id: string;
  name: string;
  value: number;
  category: string;
  description?: string;
  trend?: number;
  metadata?: Record<string, any>;
}

export interface MetricGroup {
  title: string;
  metrics: CharacterMetric[];
}

export interface MetricsData {
  groups: MetricGroup[];
  trends: Record<string, number>;
}

// Shared Types
export interface VisualizationDimensions {
  width: number;
  height: number;
  margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface VisualizationTheme {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    text: {
      primary: string;
      secondary: string;
    };
    background: {
      primary: string;
      secondary: string;
    };
  };
  fonts: {
    primary: string;
    secondary: string;
  };
}

// Component Props Types
export interface CharacterNetworkProps {
  characters: Character[];
  relationships: Relationship[];
  selectedCharacterId?: string;
  onCharacterSelect?: (characterId: string) => void;
  onRelationshipSelect?: (relationship: Relationship) => void;
  dimensions?: Partial<VisualizationDimensions>;
  theme?: Partial<VisualizationTheme>;
}

export interface CharacterTimelineProps {
  characters: Character[];
  events: TimelineEvent[];
  selectedCharacterId?: string;
  onEventClick?: (event: TimelineEvent) => void;
  timeRange?: {
    start: number;
    end: number;
  };
  dimensions?: Partial<VisualizationDimensions>;
  theme?: Partial<VisualizationTheme>;
}

export interface CharacterMetricsProps {
  character: Character;
  metrics: CharacterMetric[];
  onMetricClick?: (metric: CharacterMetric) => void;
  dimensions?: Partial<VisualizationDimensions>;
  theme?: Partial<VisualizationTheme>;
}

// Animation Types
export interface TransitionConfig {
  duration: number;
  ease: (t: number) => number;
}

export interface AnimationConfig {
  enter: TransitionConfig;
  update: TransitionConfig;
  exit: TransitionConfig;
}

// Interaction Types
export interface InteractionEvent {
  type: 'click' | 'hover' | 'drag';
  target: {
    type: 'node' | 'link' | 'event' | 'metric';
    id: string;
  };
  data: any;
  position: {
    x: number;
    y: number;
  };
}

export interface InteractionHandlers {
  onClick?: (event: InteractionEvent) => void;
  onHover?: (event: InteractionEvent) => void;
  onDrag?: (event: InteractionEvent) => void;
}

// Update Types
export interface VisualizationUpdate {
  type: 'data' | 'selection' | 'theme' | 'dimensions';
  payload: any;
  timestamp: number;
}

export interface UpdateHandlers {
  onDataUpdate?: (update: VisualizationUpdate) => void;
  onSelectionUpdate?: (update: VisualizationUpdate) => void;
  onThemeUpdate?: (update: VisualizationUpdate) => void;
  onDimensionsUpdate?: (update: VisualizationUpdate) => void;
}

export interface ThemeFrequencyData {
  theme: string;
  frequency: number;
  color?: string;
}

export interface CharacterInteractionData {
  source: string;
  target: string;
  weight: number;
}

export interface StyleMetric {
  category: string;
  value: number;
  benchmark?: number;
}

export interface ChartOptions {
  isDarkMode: boolean;
  height?: number;
  width?: number;
  animate?: boolean;
}

export type ChartDataPoint = {
  label: string;
  value: number;
  color?: string;
};

/**
 * Base interface for all visualization renderer components
 * @template T The type of data being rendered
 */
export interface BaseRendererProps<T = unknown> {
  /** The data to be rendered */
  data: T;
  /** Optional callback when data is updated */
  onUpdate?: (updatedData: T) => void;
  /** Optional CSS class name for styling */
  className?: string;
}

// Define types for visualization components

export interface Node {
  id: string;
  label: string;
  type: string;
  size?: number;
  color?: string;
  x?: number;
  y?: number;
}

export interface Edge {
  source: string;
  target: string;
  type?: string;
  weight?: number;
  color?: string;
}

export interface GraphData {
  nodes: Node[];
  links: Edge[];
}

export interface CharacterNetworkData {
  nodes: Node[];
  links: Edge[];
  centrality?: Record<string, number>;
  communities?: Record<string, number>;
}

export interface AnalysisResultData {
  nodes: any[];
  connections: any[];
  importance?: Record<string, number>;
}

/**
 * Represents a node in the network graph
 */
export interface NetworkGraphProps {
  /** Array of nodes to display */
  nodes: Node[];
  /** Array of edges connecting the nodes */
  edges: Edge[];
  /** Type of the network graph */
  type: 'character' | 'belief' | 'theme';
  /** Optional callback when a node is clicked */
  onNodeClick?: (node: Node, event: MouseEvent) => void;
  /** Optional callback when an edge is clicked */
  onEdgeClick?: (edge: Edge, event: MouseEvent) => void;
  /** Optional width of the graph */
  width?: number;
  /** Optional height of the graph */
  height?: number;
  /** Optional CSS class name */
  className?: string;
}

/**
 * Extends Node with specific properties for belief nodes
 */
export interface BeliefNode extends Node {
  /** Type of the node, must be 'belief' */
  type: 'belief';
  /** Additional data specific to belief nodes */
  data?: {
    /** Evidence supporting the belief */
    evidence?: string[];
    /** Strength of the belief (0-100) */
    strength?: number;
    /** Impact of the belief (0-100) */
    impact?: number;
    /** Connections to other nodes */
    connections?: Array<{
      /** Target node identifier */
      target: string;
      /** Type of connection */
      type: string;
      /** Strength of connection (0-100) */
      strength: number;
    }>;
  };
}

/**
 * Extends Node with specific properties for character nodes
 */
export interface CharacterNode extends Node {
  /** Type of the node, must be 'character' */
  type: 'character';
  /** Additional data specific to character nodes */
  data?: {
    /** Number of mentions in the text */
    mentions?: number;
    /** Character type or role */
    type?: string;
    /** Character traits */
    traits?: string[];
    /** Relationships with other characters */
    relationships?: Array<{
      /** Target character identifier */
      target: string;
      /** Type of relationship */
      type: string;
      /** Strength of relationship (0-100) */
      strength: number;
    }>;
    /** Character arc information */
    arc?: {
      /** Current stage in the character's arc */
      stage: string;
      /** Progress through the arc (0-100) */
      progress: number;
    };
    /** Sentiment analysis results */
    sentiment?: {
      /** Positive sentiment (0-1) */
      positive: number;
      /** Negative sentiment (0-1) */
      negative: number;
      /** Neutral sentiment (0-1) */
      neutral: number;
    };
  };
}

/**
 * Extends Node with specific properties for theme nodes
 */
export interface ThemeNode extends Node {
  /** Type of the node, must be 'theme' */
  type: 'theme';
  /** Additional data specific to theme nodes */
  data?: {
    /** Strength of the theme (0-100) */
    strength?: number;
    /** Number of occurrences in the text */
    occurrences?: number;
    /** Related character identifiers */
    relatedCharacters?: string[];
    /** Examples of the theme in the text */
    examples?: Array<{
      /** Example text */
      text: string;
      /** Context surrounding the example */
      context: string;
      /** Sentiment of the example (-1 to 1) */
      sentiment?: number;
    }>;
    /** Sentiment analysis results */
    sentiment?: {
      /** Positive sentiment (0-1) */
      positive: number;
      /** Negative sentiment (0-1) */
      negative: number;
      /** Neutral sentiment (0-1) */
      neutral: number;
    };
    /** Progression of the theme throughout the narrative */
    progression?: Array<{
      /** Chapter or section number */
      chapter: number;
      /** Strength of the theme in this chapter (0-100) */
      strength: number;
    }>;
  };
}

/**
 * Props for the BeliefRenderer component
 */
export interface BeliefRendererProps {
  /** The belief node to render */
  node: BeliefNode;
  /** Whether the node is selected */
  selected: boolean;
  /** Optional callback when the node is clicked */
  onClick?: (node: BeliefNode) => void;
}

/**
 * Props for the CharacterRenderer component
 */
export interface CharacterRendererProps {
  /** The character node to render */
  node: CharacterNode;
  /** Whether the node is selected */
  selected: boolean;
  /** Optional callback when the node is clicked */
  onClick?: (node: CharacterNode) => void;
}

/**
 * Props for the ThemeRenderer component
 */
export interface ThemeRendererProps {
  /** The theme node to render */
  node: ThemeNode;
  /** Whether the node is selected */
  selected: boolean;
  /** Optional callback when the node is clicked */
  onClick?: (node: ThemeNode) => void;
}

/**
 * Props for the SmartTabPanel component
 */
export interface SmartTabPanelProps {
  /** Child components */
  children?: React.ReactNode;
  /** Index of this tab panel */
  index: number;
  /** Currently selected tab value */
  value: number;
  /** Optional CSS class name */
  className?: string;
}
