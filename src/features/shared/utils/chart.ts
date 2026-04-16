import { PlotPoint } from '@/features/shared/utils/types/narrative';

/**
 * Transforms and sorts plot points by chapter
 */
export function transformPlotPoints(points: PlotPoint[]): PlotPoint[] {
  return [...points].sort((a, b) => a.chapter - b.chapter);
}

/**
 * Formats plot point type from snake_case to Title Case
 */
export function formatPlotPointType(type: string): string {
  return type
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Formats significance value as percentage
 */
export function formatSignificance(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/**
 * Finds a plot point by chapter number
 */
export function findPlotPointByChapter(
  points: PlotPoint[],
  chapter: number
): PlotPoint | undefined {
  return points.find(point => point.chapter === chapter);
}

/**
 * Gets the next or previous plot point
 */
export function getAdjacentPlotPoint(
  points: PlotPoint[],
  currentChapter: number,
  direction: 'next' | 'prev'
): PlotPoint | undefined {
  const sortedPoints = transformPlotPoints(points);
  const currentIndex = sortedPoints.findIndex(p => p.chapter === currentChapter);

  if (currentIndex === -1) {return undefined;}

  const targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
  return sortedPoints[targetIndex];
}

/**
 * Validates a plot point object
 */
export function isValidPlotPoint(point: PlotPoint): boolean {
  return !!(
    point &&
    typeof point.chapter === 'number' &&
    typeof point.significance === 'number' &&
    typeof point.description === 'string' &&
    Array.isArray(point.characters) &&
    Array.isArray(point.themes)
  );
}

/**
 * Gets color for plot point type
 */
export function getPlotPointColor(type: string): string {
  const colorMap: Record<string, string> = {
    setup: '#8884d8',
    climax: '#ff7300',
    resolution: '#00C49F',
  };
  return colorMap[type] || '#8884d8';
}

/**
 * Calculates chart dimensions based on container width and data points
 */
export function calculateChartDimensions(
  containerWidth: number,
  dataPoints: number
): { barWidth: number; margins: { top: number; right: number; bottom: number; left: number } } {
  const minBarWidth = 30;
  const maxBarWidth = 60;
  const margins = { top: 20, right: 20, bottom: 40, left: 60 };

  // Calculate bar width within constraints
  const availableWidth = containerWidth - margins.left - margins.right;
  const calculatedBarWidth = availableWidth / dataPoints;
  const barWidth = Math.max(
    minBarWidth,
    Math.min(maxBarWidth, calculatedBarWidth)
  );

  return { barWidth, margins };
}
