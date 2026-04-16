export interface EnhancedResolutionMetrics {
    effectiveness: EffectivenessMetrics;
    impact: ImpactMetrics;
    narrative: NarrativeMetrics;
    character: CharacterMetrics;
    dramatic: DramaticMetrics;
}

export interface EffectivenessMetrics {
    overall: number;  // 0-100
    components: {
        logicalCoherence: number;
        emotionalSatisfaction: number;
        thematicRelevance: number;
        narrativeTension: number;
        pacing: number;
    };
    contextualFactors: {
        buildup: number;
        timing: number;
        preparation: number;
        execution: number;
    };
}

export interface ImpactMetrics {
    psychological: {
        emotionalResonance: number;
        characterGrowth: number;
        relationshipDevelopment: number;
        audienceEngagement: number;
    };
    narrative: {
        plotProgression: number;
        storyMomentum: number;
        thematicReinforcement: number;
        worldImpact: number;
    };
    dramatic: {
        tensionResolution: number;
        catharsis: number;
        surpriseValue: number;
        satisfaction: number;
    };
}

export interface NarrativeMetrics {
    structure: {
        coherence: number;
        complexity: number;
        integration: number;
        balance: number;
    };
    momentum: {
        pacing: number;
        tension: number;
        engagement: number;
        flow: number;
    };
    themes: {
        relevance: number;
        development: number;
        resolution: number;
        impact: number;
    };
}

export interface CharacterMetrics {
    transformation: {
        depth: number;
        authenticity: number;
        impact: number;
        permanence: number;
    };
    relationships: {
        development: number;
        impact: number;
        dynamics: number;
        resolution: number;
    };
    arc: {
        completion: number;
        coherence: number;
        satisfaction: number;
        resonance: number;
    };
}

export interface DramaticMetrics {
    tension: {
        build: number;
        release: number;
        effectiveness: number;
        pacing: number;
    };
    conflict: {
        resolution: number;
        satisfaction: number;
        impact: number;
        consequences: number;
    };
    dramaticaAlignment: {
        throughline: number;
        character: number;
        theme: number;
        plot: number;
    };
} 