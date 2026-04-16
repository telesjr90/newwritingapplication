import { ChartPoint, PlotPoint } from '@/features/analysis/components/narrative/utils/types/narrative';

/**
 * Transforms plot points into chart-compatible data format
 * @param plotPoints - Array of plot points from the narrative analysis
 * @returns Array of chart points sorted by chapter
 */
export const transformPlotPoints = (plotPoints: PlotPoint[]): ChartPoint[] => {
  return plotPoints
    .sort((a, b) => a.chapter - b.chapter)
    .map(point => ({
      chapter: point.chapter,
      significance: point.significance,
      type: point.type,
      description: point.description,
    }));
};

/**
 * Formats the plot point type for display
 * @param type - Raw plot point type from the data
 * @returns Formatted type string with proper capitalization and spacing
 */
export const formatPlotPointType = (type: string): string => {
  return type
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Calculates the significance percentage for display
 * @param significance - Raw significance value (0-1)
 * @returns Formatted percentage string
 */
export const formatSignificance = (significance: number): string => {
  return `${Math.round(significance * 100)}%`;
};

/**
 * Finds a plot point by chapter number
 * @param plotPoints - Array of plot points
 * @param chapter - Chapter number to search for
 * @returns The found plot point or undefined
 */
export const findPlotPointByChapter = (
  plotPoints: PlotPoint[],
  chapter: number
): PlotPoint | undefined => {
  return plotPoints.find(point => point.chapter === chapter);
};

/**
 * Gets the next or previous plot point for keyboard navigation
 * @param plotPoints - Array of plot points
 * @param currentChapter - Current chapter number
 * @param direction - Direction to move ('next' or 'prev')
 * @returns The next or previous plot point, or undefined if at the end
 */
export const getAdjacentPlotPoint = (
  plotPoints: PlotPoint[],
  currentChapter: number,
  direction: 'next' | 'prev'
): PlotPoint | undefined => {
  const sortedPoints = plotPoints.sort((a, b) => a.chapter - b.chapter);
  const currentIndex = sortedPoints.findIndex(
    p => p.chapter === currentChapter
  );

  if (currentIndex === -1) {return undefined;}

  const targetIndex =
    direction === 'next' ? currentIndex + 1 : currentIndex - 1;
  return sortedPoints[targetIndex];
};

/**
 * Checks if a plot point has valid data for display
 * @param point - Plot point to validate
 * @returns True if the plot point has all required fields
 */
export const isValidPlotPoint = (point: PlotPoint): boolean => {
  return (
    typeof point.chapter === 'number' &&
    typeof point.significance === 'number' &&
    typeof point.description === 'string' &&
    Array.isArray(point.characters) &&
    Array.isArray(point.themes)
  );
};

/**
 * Gets the color for a plot point based on its type
 * @param type - Plot point type
 * @returns Color hex code
 */
export const getPlotPointColor = (type: string): string => {
  const colors = {
    setup: '#8884d8',
    inciting_incident: '#82ca9d',
    rising_action: '#ffc658',
    climax: '#ff7300',
    falling_action: '#0088fe',
    resolution: '#00C49F',
  };

  return colors[type as keyof typeof colors] || '#8884d8';
};

/**
 * Calculates chart dimensions based on container size and data points
 * @param containerWidth - Width of the container
 * @param dataPoints - Number of data points
 * @returns Optimal bar width and chart margins
 */
export const calculateChartDimensions = (
  containerWidth: number,
  dataPoints: number
) => {
  const minBarWidth = 30;
  const maxBarWidth = 60;
  const margins = {
    left: 60,
    right: 20,
    top: 20,
    bottom: 40,
  };

  const availableWidth = containerWidth - margins.left - margins.right;
  const calculatedBarWidth = Math.floor(availableWidth / dataPoints);
  const barWidth = Math.min(
    Math.max(calculatedBarWidth, minBarWidth),
    maxBarWidth
  );

  return {
    barWidth,
    margins,
  };
};
