export interface Character {
  id: string;
  name: string;
  role?: string;
  description?: string;
  mentions?: number;
  traits?: Array<{
    category: string;
    value: string;
    evidence: string;
  }>;
  relationships?: Array<{
    character: string;
    description: string;
  }>;
  arcs?: Array<{
    name: string;
    description: string;
    progress: number;
  }>;
  color?: string;
  group?: string;
}

export interface Relationship {
  source: string;
  target: string;
  type: string;
  strength: number;
}

export interface Interaction {
  id: string;
  characters: string[];
  type: string;
  timestamp: number;
  description: string;
  intensity: number;
  location?: string;
  context?: string;
}

export interface GraphNode {
  id: string;
  name: string;
  color?: string;
  x?: number;
  y?: number;
}

export interface GraphLink {
  source: string;
  target: string;
  value: number;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface TimeRange {
  start: number;
  end: number;
}
