export interface CharacterDevelopmentAnalysis {
    arc: CharacterArc;
    emotionalJourney: EmotionalJourney;
    conflicts: ConflictAnalysis;
    transformation: TransformationMetrics;
}

export interface CharacterArc {
    stages: ArcStage[];
    completeness: number;  // 0-100
    coherence: number;     // 0-100
    impact: number;        // 0-100
}

export interface ArcStage {
    name: string;
    position: number;      // 0-100 through story
    state: CharacterState;
    catalystEvent?: string;
    resolution?: string;
}

export interface EmotionalJourney {
    states: EmotionalState[];
    volatility: number;    // 0-100
    growth: number;        // -100 to 100
    keyTransitions: EmotionalTransition[];
}

export interface ConflictAnalysis {
    internal: InternalConflict[];
    external: ExternalConflict[];
    resolutionQuality: number;  // 0-100
    unresolved: string[];
}

export interface TransformationMetrics {
    startingState: CharacterState;
    endingState: CharacterState;
    growthAreas: GrowthArea[];
    transformationScore: number;  // 0-100
    believability: number;        // 0-100
} 