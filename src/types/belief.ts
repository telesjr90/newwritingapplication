export interface BeliefNode {
  id: string;
  type: 'core' | 'derived';
  strength: number;
  context: {
    domain: string;
    confidence: number;
  };
}

export interface BeliefRelation {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  strength: number;
}

export interface Pattern {
  id: string;
  type: string;
  nodes: string[];
  confidence: number;
  context: {
    domain: string;
  };
} 