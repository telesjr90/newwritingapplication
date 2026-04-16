export interface CognitiveAnalysis {
    mentalModels: MentalModelAnalysis;
    decisionMaking: DecisionMakingAnalysis;
    beliefs: BeliefSystemAnalysis;
    learning: LearningAnalysis;
}

export interface MentalModelAnalysis {
    models: MentalModel[];
    evolution: ModelEvolution[];
    accuracy: number;  // 0-100
    adaptability: number;  // 0-100
    complexity: {
        depth: number;
        interconnections: number;
        flexibility: number;
    };
}

export interface DecisionMakingAnalysis {
    processes: DecisionProcess[];
    patterns: {
        recurring: DecisionPattern[];
        emerging: DecisionPattern[];
        changing: DecisionPattern[];
    };
    quality: {
        rationality: number;
        emotionalInfluence: number;
        effectiveness: number;
        consistency: number;
    };
    factors: {
        internal: DecisionFactor[];
        external: DecisionFactor[];
        weight: Map<string, number>;
    };
}

export interface BeliefSystemAnalysis {
    core: CoreBelief[];
    peripheral: PeripheralBelief[];
    changes: {
        gradual: BeliefChange[];
        sudden: BeliefChange[];
        resistance: BeliefResistance[];
    };
    structure: {
        coherence: number;
        stability: number;
        flexibility: number;
    };
}

export interface LearningAnalysis {
    patterns: LearningPattern[];
    capacity: {
        speed: number;
        retention: number;
        application: number;
    };
    insights: {
        major: Insight[];
        minor: Insight[];
        potential: Insight[];
    };
    adaptation: {
        rate: number;
        effectiveness: number;
        sustainability: number;
    };
} 