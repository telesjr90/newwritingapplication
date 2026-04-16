export interface RelationshipDynamicsAnalysis {
    flows: DynamicFlowAnalysis;
    tensions: TensionAnalysis;
    equilibrium: EquilibriumAnalysis;
    disruptions: DisruptionAnalysis;
    metrics: DynamicsMetrics;
}

export interface DynamicFlowAnalysis {
    patterns: FlowPattern[];
    channels: FlowChannel[];
    intensity: {
        current: number;  // 0-100
        historical: number[];
        projected: number[];
    };
    characteristics: {
        stability: number;  // 0-100
        directionality: number;  // -100 to 100
        complexity: number;  // 0-100
    };
}

export interface TensionAnalysis {
    points: TensionPoint[];
    networks: TensionNetwork[];
    resolution: {
        paths: ResolutionPath[];
        probability: number;  // 0-100
        impact: TensionImpact;
    };
    patterns: {
        escalation: EscalationPattern[];
        deescalation: DeescalationPattern[];
        cycles: TensionCycle[];
    };
}

export interface EquilibriumAnalysis {
    state: {
        current: EquilibriumState;
        stability: number;  // 0-100
        sustainability: number;  // 0-100
    };
    forces: {
        stabilizing: Force[];
        destabilizing: Force[];
        resultant: number;  // -100 to 100
    };
    transitions: {
        historical: StateTransition[];
        predicted: StateTransition[];
        triggers: TransitionTrigger[];
    };
}

export interface DisruptionAnalysis {
    events: DisruptionEvent[];
    patterns: DisruptionPattern[];
    impact: {
        immediate: ImmediateImpact;
        cascading: CascadingEffect[];
        recovery: RecoveryPath[];
    };
    resilience: {
        score: number;  // 0-100
        factors: ResilienceFactor[];
        adaptability: number;  // 0-100
    };
} 