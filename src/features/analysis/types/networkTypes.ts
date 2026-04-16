export interface GraphNode {
  id: string;
  name: string;
  group?: number;
  color?: string;
  [key: string]: unknown;
}

export interface GraphLink {
  source: string;
  target: string;
  value?: number;
  color?: string;
  [key: string]: unknown;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}
