export interface CognitivePattern {
  id: string;
  name: string;
  description: string;
  confidence: number;
  severity: number;
  occurrences?: Array<{
    id: string;
    text: string;
  }>;
  examples?: string[];
  affectedBeliefs?: string[];
}

export interface ThoughtProcess {
  id: string;
  sourceBeliefId: string;
  type: 'deductive' | 'inductive' | 'abductive' | 'analogical';
  strength: number;
  connections: ThoughtConnection[];
  reasoning: ReasoningProcess;
}

export interface ThoughtConnection {
  targetId: string;
  strength: number;
  type: 'reinforcing' | 'challenging' | 'neutral';
}

export interface ReasoningProcess {
  type: 'deductive' | 'inductive' | 'abductive' | 'analogical';
  confidence: number;
  evidence: Evidence[];
  assumptions: string[];
}

export interface Evidence {
  id: string;
  type: 'empirical' | 'logical' | 'testimonial';
  strength: number;
  source?: string;
}

export interface CognitiveAnalysis {
  thoughtProcesses: ThoughtProcess[];
  biases: CognitivePattern[];
  metrics: CognitiveMetrics;
  timestamp: string;
}

export interface CognitiveMetrics {
  flexibility: number;
  consistency: number;
  complexity: number;
  resilience: number;
} 