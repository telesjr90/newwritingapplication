export interface NetworkNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: string;
  strength?: number;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface NetworkLink extends d3.SimulationLinkDatum<NetworkNode> {
  source: string | NetworkNode;
  target: string | NetworkNode;
  type: string;
  strength: number;
}

export interface ForceDirectedGraphProps {
  nodes: NetworkNode[];
  links: NetworkLink[];
  width?: number;
  height?: number;
  onNodeClick?: (node: NetworkNode) => void;
  onLinkClick?: (link: NetworkLink) => void;
  className?: string;
}

export interface ProcessGraphProps {
  nodes: NetworkNode[];
  links: NetworkLink[];
  width?: number;
  height?: number;
  direction?: 'horizontal' | 'vertical';
  onNodeClick?: (node: NetworkNode) => void;
}

export interface SymbolismGraphProps {
  data: {
    nodes: NetworkNode[];
    links: NetworkLink[];
  };
  onSymbolClick?: (symbolId: string) => void;
  width?: number;
  height?: number;
}

export interface StoryStructureMapProps {
  nodes: NetworkNode[];
  links: NetworkLink[];
  width?: number;
  height?: number;
  onNodeClick?: (node: NetworkNode) => void;
  selectedNodeId?: string;
  showLabels?: boolean;
}
