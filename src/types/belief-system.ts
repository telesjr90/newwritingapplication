import * as d3 from 'd3';

export interface Evidence {
    id: string;
    text: string;
    source: string;
    confidence: number;
}

export interface Impact {
    id: string;
    description: string;
    strength: number;
}

export interface Belief extends d3.SimulationNodeDatum {
    id: string;
    statement: string;
    type: 'core' | 'supporting' | 'conflicting';
    confidence: number;
    evidence: Evidence[];
    impacts: Impact[];
    x?: number;
    y?: number;
    fx?: number | null;
    fy?: number | null;
}

export interface BeliefRelation extends d3.SimulationLinkDatum<Belief> {
    source: string | Belief;
    target: string | Belief;
    type: 'supports' | 'conflicts' | 'influences';
    strength: number;
    evidence: Evidence[];
}

export interface BeliefChange {
    id: string;
    timestamp: number;
    type: 'strengthened' | 'weakened' | 'modified' | 'abandoned';
    previousState: {
        statement: string;
        confidence: number;
    };
    cause: string;
    evidence: Evidence[];
}

export interface BeliefNetwork {
    nodes: Belief[];
    edges: BeliefRelation[];
    metadata: {
        coherence: number;
        stability: number;
        complexity: number;
        conflictDegree: number;
    };
}

export interface BeliefAnalysisResult {
    network: BeliefNetwork;
    conflicts: Array<{
        beliefs: [string, string];
        type: 'direct' | 'indirect';
        severity: number;
        resolution?: string;
        evidence: Evidence[];
    }>;
    changes: BeliefChange[];
    impacts: Array<{
        beliefId: string;
        impacts: Impact[];
    }>;
}

export interface BeliefDetectionOptions {
    minConfidence: number;
    maxBeliefs: number;
    includeIndirectEvidence: boolean;
    includeImpliedBeliefs: boolean;
    contextWindowSize: number;
    trackChanges: boolean;
}

export interface IBeliefDetector {
    detectBeliefs(
        text: string,
        options: BeliefDetectionOptions
    ): Promise<BeliefAnalysisResult>;

    analyzeBeliefNetwork(
        beliefs: Belief[]
    ): Promise<BeliefNetwork>;

    detectConflicts(
        network: BeliefNetwork
    ): Promise<BeliefAnalysisResult['conflicts']>;

    trackBeliefChanges(
        previousNetwork: BeliefNetwork,
        currentNetwork: BeliefNetwork
    ): Promise<BeliefChange[]>;

    assessImpact(
        belief: Belief,
        context: {
            characters: any[];
            plot: any;
            themes: any[];
        }
    ): Promise<Impact[]>;
} 