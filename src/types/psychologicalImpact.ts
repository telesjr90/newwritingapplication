export interface PsychologicalImpact {
    emotional: EmotionalImpactMetrics;
    cognitive: CognitiveImpactMetrics;
    behavioral: BehavioralImpactMetrics;
    social: SocialImpactMetrics;
    audience: AudienceImpactMetrics;
}

export interface EmotionalImpactMetrics {
    states: EmotionalStateTransition[];
    intensity: {
        peak: number;
        average: number;
        variance: number;
        progression: number[];
    };
    valence: {
        before: number;
        after: number;
        shift: number;
        stability: number;
    };
    complexity: {
        layering: number;
        nuance: number;
        authenticity: number;
        consistency: number;
    };
}

export interface CognitiveImpactMetrics {
    awareness: {
        self: number;
        others: number;
        situation: number;
    };
    growth: {
        insights: string[];
        paradigmShifts: CognitiveShift[];
        understanding: number;
    };
    decisionMaking: {
        quality: number;
        process: string;
        consequences: string[];
    };
    beliefs: {
        changes: BeliefChange[];
        strength: number;
        flexibility: number;
    };
}

export interface BehavioralImpactMetrics {
    patterns: {
        before: BehaviorPattern[];
        after: BehaviorPattern[];
        changes: BehaviorChange[];
    };
    adaptation: {
        speed: number;
        effectiveness: number;
        sustainability: number;
    };
    responses: {
        immediate: Response[];
        longTerm: Response[];
        consistency: number;
    };
}

export interface SocialImpactMetrics {
    relationships: {
        quality: number;
        dynamics: RelationshipDynamic[];
        changes: RelationshipChange[];
    };
    interactions: {
        frequency: number;
        quality: number;
        patterns: InteractionPattern[];
    };
    support: {
        giving: number;
        receiving: number;
        reciprocity: number;
    };
}

export interface AudienceImpactMetrics {
    engagement: {
        emotional: number;
        intellectual: number;
        empathetic: number;
    };
    response: {
        immediate: ResponseType[];
        lasting: ResponseType[];
        intensity: number;
    };
    connection: {
        character: number;
        story: number;
        themes: number;
    };
} 