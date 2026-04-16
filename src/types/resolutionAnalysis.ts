export interface ResolutionAnalysis {
    resolution: Resolution;
    pathway: ResolutionPathway;
    impact: ResolutionImpact;
    patterns: ResolutionPattern[];
    metrics: ResolutionMetrics;
}

export interface Resolution {
    id: string;
    conflictId: string;
    type: ResolutionType;
    method: ResolutionMethod;
    participants: ResolutionParticipant[];
    outcome: ResolutionOutcome;
}

export type ResolutionType = {
    category: 'direct' | 'indirect' | 'symbolic' | 'open-ended';
    subtype: string;
    dramaticaElement?: string;
};

export interface ResolutionPathway {
    stages: ResolutionStage[];
    duration: number;  // Number of scenes
    complexity: number;  // 0-100
    effectiveness: number;  // 0-100
    obstacles: ResolutionObstacle[];
}

export interface ResolutionStage {
    name: string;
    events: ResolutionEvent[];
    characterStates: Map<string, CharacterState>;
    tensionLevel: number;  // 0-100
    progress: number;  // 0-100
}

export interface ResolutionImpact {
    immediate: ImmediateImpact[];
    longTerm: LongTermImpact[];
    characterGrowth: CharacterGrowthImpact[];
    storyProgression: StoryProgressionImpact;
}

export interface ResolutionPattern {
    type: string;
    effectiveness: number;  // 0-100
    frequency: number;
    dramaticaAlignment: number;  // 0-100
    characterArcs: string[];  // Character IDs
}

export interface ResolutionMetrics {
    satisfactionScore: number;  // 0-100
    coherenceScore: number;    // 0-100
    dramaticImpact: number;    // 0-100
    characterGrowth: number;   // 0-100
    thematicRelevance: number; // 0-100
} 