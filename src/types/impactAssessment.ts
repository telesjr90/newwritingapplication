export interface ImpactAssessment {
    direct: DirectImpact;
    indirect: IndirectImpact;
    cascading: CascadingEffects;
    systemic: SystemicEffects;
    predictions: ImpactPredictions;
}

export interface DirectImpact {
    story: {
        structure: StructuralImpact;
        pacing: PacingImpact;
        tension: TensionImpact;
        coherence: number;  // 0-100
    };
    character: {
        individual: Map<string, CharacterImpact>;
        relationships: RelationshipImpact[];
        development: DevelopmentImpact;
    };
    thematic: {
        primary: ThemeImpact;
        secondary: ThemeImpact[];
        integration: number;  // 0-100
    };
}

export interface IndirectImpact {
    rippleEffects: RippleEffect[];
    secondaryChanges: SecondaryChange[];
    hiddenInfluences: HiddenInfluence[];
    metrics: {
        reach: number;  // 0-100
        significance: number;  // 0-100
        duration: number;  // 0-100
    };
}

export interface CascadingEffects {
    chains: EffectChain[];
    nodes: ImpactNode[];
    propagation: {
        speed: number;  // 0-100
        intensity: number;  // 0-100
        coverage: number;  // 0-100
    };
    outcomes: {
        immediate: Outcome[];
        longTerm: Outcome[];
        potential: PotentialOutcome[];
    };
}

export interface SystemicEffects {
    balance: SystemBalance;
    stability: SystemStability;
    evolution: SystemEvolution;
    resilience: {
        current: number;  // 0-100
        projected: number;  // 0-100
        factors: ResilienceFactor[];
    };
}

export interface ImpactPredictions {
    shortTerm: Prediction[];
    longTerm: Prediction[];
    scenarios: {
        best: PredictedScenario;
        worst: PredictedScenario;
        likely: PredictedScenario;
    };
    confidence: {
        overall: number;  // 0-100
        factors: ConfidenceFactor[];
    };
} 