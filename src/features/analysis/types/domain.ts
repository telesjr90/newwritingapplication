export interface DomainNode {
  id: string;
  name: string;
  attributes: {
    complexity: number;
    stability: number;
  };
  relationships: Array<{
    targetId: string;
    type: string;
    strength: number;
  }>;
  metrics: {
    coupling: number;
    complexity: number;
    coverage: number;
  };
}

export interface DomainElement {
  name: string;
  description: string;
  impact: number;
  confidence: number;
  evidence: string[];
}

export interface DomainPattern {
  name: string;
  elements: DomainElement[];
  confidence: number;
}

export interface BiasPattern {
  id: string;
  type: string;
  description: string;
  severity: number;
  affected_domains: string[];
}

export interface ProcessNode {
  id: string;
  name: string;
  type: string;
  parentIds: string[];
}

export interface ProcessEdge {
  source: string;
  target: string;
  type: string;
}

export interface BeliefNode {
  id: string;
  name: string;
  type: string;
  certainty: number;
  influence: number;
}

export interface BeliefEdge {
  source: string;
  target: string;
  strength: number;
}
