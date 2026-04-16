export interface SymbolNode {
  id: string;
  name: string;
  group: number;
  description: string;
}

export interface SymbolLink {
  source: string;
  target: string;
  value: number;
}

export interface SymbolismGraph {
  nodes: SymbolNode[];
  links: SymbolLink[];
}
