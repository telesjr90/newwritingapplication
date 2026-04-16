export interface Belief {
  id: string;
  type: 'core' | 'supporting' | 'conflicting' | 'neutral';
  statement: string;
  confidence: number;
  strength: number;
  metadata: {
    frequency: number;
    strength: number;
  };
  evidence: Array<{
    id: string;
    type: string;
    confidence: number;
  }>;
  context: {
    domain: string;
    confidence: number;
  };
}

export interface BeliefRelation {
  id: string;
  sourceId: string;
  targetId: string;
  type: 'supports' | 'conflicts' | 'influences';
  strength: number;
  evidence: Array<{
    id: string;
    type: string;
    confidence: number;
  }>;
}

export interface BeliefSystem {
  id: string;
  beliefs: Belief[];
  relations: BeliefRelation[];
  metadata: {
    coherence: number;
    stability: number;
    impact: number;
    evidence: number;
    confidence: number;
  };
}

export interface BeliefAnalysisResult {
  timestamp: Date;
  patterns: Array<{
    id: string;
    name: string;
    description: string;
    type: string;
    confidence: number;
  }>;
  metrics: {
    coherence: number;
    stability: number;
    impact: number;
    evidence: number;
    confidence: number;
  };
  graph: Belief[];
}

export interface BeliefGraphProps {
  nodes: Belief[];
  width?: number;
  height?: number;
  onNodeClick?: (node: Belief) => void;
}

export interface BeliefMetricsProps {
  metrics: {
    coherence: number;
    stability: number;
    impact: number;
    evidence: number;
    confidence: number;
  };
  className?: string;
}

export interface BeliefNetworkGraphProps {
  beliefs: Belief[];
  relations: BeliefRelation[];
  width?: number;
  height?: number;
  onBeliefClick?: (belief: Belief) => void;
  onRelationClick?: (relation: BeliefRelation) => void;
}

export interface BeliefNodeProps {
  data: {
    belief: Belief;
  };
  selected: boolean;
}

export interface BeliefSystemAnalysisViewProps {
  currentSystem?: BeliefSystem;
  onAnalysisComplete?: (result: BeliefAnalysisResult) => void;
}
