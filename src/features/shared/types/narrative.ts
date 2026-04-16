/**
 * Represents a plot point type
 */
export type PlotPointType =
  | 'setup'
  | 'inciting_incident'
  | 'rising_action'
  | 'climax'
  | 'falling_action'
  | 'resolution';

/**
 * Represents a plot point in the narrative
 */
export interface PlotPoint {
  id: string;
  chapter: number;
  type: PlotPointType;
  description: string;
  significance: number;
  characters: string[];
  themes: string[];
}

/**
 * Represents chart dimensions configuration
 */
export interface ChartDimensions {
  barWidth: number;
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

/**
 * Represents a color mapping for plot point types
 */
export interface PlotPointColorMap {
  [key: string]: string;
}
