import { 
  NetworkNode, 
  NetworkLink, 
  TimelineEvent, 
  CharacterMetric,
  VisualizationDimensions,
  VisualizationTheme
} from '@/utils/types/visualization';
import { Character, Relationship } from '@/utils/types/analysis';

// Network Helpers
export function createNetworkData(
  characters: Character[],
  relationships: Relationship[]
): { nodes: NetworkNode[]; links: NetworkLink[] } {
  const nodes: NetworkNode[] = characters.map(char => ({
    id: char.id,
    name: char.name,
    type: char.type || 'character',
    importance: char.importance || 1,
  }));

  const links: NetworkLink[] = relationships.map(rel => ({
    source: rel.sourceId,
    target: rel.targetId,
    type: rel.type || 'relationship',
    strength: rel.strength || 1,
    value: rel.value || 1
  }));

  return { nodes, links };
}

export function calculateNetworkLayout(
  nodes: NetworkNode[],
  links: NetworkLink[],
  dimensions: VisualizationDimensions
): NetworkNode[] {
  // Simple force-directed layout calculation
  const width = dimensions.width - dimensions.margin.left - dimensions.margin.right;
  const height = dimensions.height - dimensions.margin.top - dimensions.margin.bottom;

  return nodes.map((node, i) => ({
    ...node,
    x: width * (0.2 + 0.6 * Math.random()),
    y: height * (0.2 + 0.6 * Math.random()),
    vx: 0,
    vy: 0
  }));
}

// Timeline Helpers
export function processTimelineEvents(
  events: TimelineEvent[],
  timeRange?: { start: number; end: number }
): TimelineEvent[] {
  let filteredEvents = [...events].sort((a, b) => a.timestamp - b.timestamp);

  if (timeRange) {
    filteredEvents = filteredEvents.filter(
      event => event.timestamp >= timeRange.start && event.timestamp <= timeRange.end
    );
  }

  return filteredEvents;
}

export function calculateTimeScale(
  events: TimelineEvent[],
  dimensions: VisualizationDimensions
): (timestamp: number) => number {
  const width = dimensions.width - dimensions.margin.left - dimensions.margin.right;
  const timeExtent = events.length > 1
    ? [events[0].timestamp, events[events.length - 1].timestamp]
    : [0, 1];

  return (timestamp: number) =>
    dimensions.margin.left +
    ((timestamp - timeExtent[0]) / (timeExtent[1] - timeExtent[0])) * width;
}

// Metrics Helpers
export function calculateMetricStats(metrics: CharacterMetric[]): {
  min: number;
  max: number;
  avg: number;
  median: number;
} {
  const values = metrics.map(m => m.value).sort((a, b) => a - b);
  const sum = values.reduce((acc, val) => acc + val, 0);

  return {
    min: values[0],
    max: values[values.length - 1],
    avg: sum / values.length,
    median: values[Math.floor(values.length / 2)]
  };
}

export function groupMetricsByCategory(
  metrics: CharacterMetric[]
): Record<string, CharacterMetric[]> {
  return metrics.reduce((acc, metric) => {
    const category = metric.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(metric);
    return acc;
  }, {} as Record<string, CharacterMetric[]>);
}

// Theme Helpers
export function mergeThemes(
  base: VisualizationTheme,
  override?: Partial<VisualizationTheme>
): VisualizationTheme {
  if (!override) {return base;}

  return {
    colors: {
      ...base.colors,
      ...override.colors,
      text: {
        ...base.colors.text,
        ...override.colors?.text
      },
      background: {
        ...base.colors.background,
        ...override.colors?.background
      }
    },
    fonts: {
      ...base.fonts,
      ...override.fonts
    }
  };
}

// Animation Helpers
export function interpolatePosition(
  start: { x: number; y: number },
  end: { x: number; y: number },
  t: number
): { x: number; y: number } {
  return {
    x: start.x + (end.x - start.x) * t,
    y: start.y + (end.y - start.y) * t
  };
}

export function easeInOutCubic(t: number): number {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Utility Functions
export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

export function calculateAspectRatio(
  width: number,
  height: number,
  target = 16 / 9
): { width: number; height: number } {
  const currentRatio = width / height;
  
  if (currentRatio > target) {
    return { width: height * target, height };
  } else {
    return { width, height: width / target };
  }
}

export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function throttle<T extends (...args: any[]) => void>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  let lastResult: ReturnType<T>;

  return function executedFunction(...args: Parameters<T>): ReturnType<T> {
    if (!inThrottle) {
      lastResult = func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
    return lastResult;
  };
}

// Color Helpers
export function interpolateColor(
  color1: string,
  color2: string,
  factor: number
): string {
  const c1 = parseColor(color1);
  const c2 = parseColor(color2);

  const r = Math.round(c1.r + (c2.r - c1.r) * factor);
  const g = Math.round(c1.g + (c2.g - c1.g) * factor);
  const b = Math.round(c1.b + (c2.b - c1.b) * factor);
  const a = c1.a + (c2.a - c1.a) * factor;

  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function parseColor(color: string): { r: number; g: number; b: number; a: number } {
  const div = document.createElement('div');
  div.style.color = color;
  document.body.appendChild(div);
  const computed = getComputedStyle(div).color;
  document.body.removeChild(div);

  const match = computed.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*(\d+(?:\.\d+)?))?\)$/);
  if (!match) {
    return { r: 0, g: 0, b: 0, a: 1 };
  }

  return {
    r: parseInt(match[1], 10),
    g: parseInt(match[2], 10),
    b: parseInt(match[3], 10),
    a: match[4] ? parseFloat(match[4]) : 1
  };
} 
