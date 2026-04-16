export interface ContentSuggestionSystem {
    suggestions: ContentSuggestion[];
    metadata: SuggestionMetadata;
    context: SuggestionContext;
    priorities: SuggestionPriorities;
}

export interface ContentSuggestion {
    id: string;
    type: SuggestionType;
    content: string;
    context: string;
    relevance: number;  // 0-100
    impact: SuggestionImpact;
    implementation: ImplementationGuide;
}

export type SuggestionType = 
    | 'character_development'
    | 'plot_point'
    | 'theme_enhancement'
    | 'world_building'
    | 'dialogue'
    | 'conflict'
    | 'resolution'
    | 'pacing';

export interface SuggestionImpact {
    story: {
        tension: number;
        coherence: number;
        engagement: number;
    };
    character: {
        development: number;
        relationships: number;
        motivation: number;
    };
    theme: {
        reinforcement: number;
        clarity: number;
        depth: number;
    };
}

export interface ImplementationGuide {
    steps: string[];
    difficulty: 'easy' | 'medium' | 'hard';
    timeEstimate: string;
    prerequisites: string[];
    potentialChallenges: string[];
}

export interface SuggestionContext {
    storyPhase: 'setup' | 'development' | 'climax' | 'resolution';
    currentThemes: string[];
    openPlotThreads: string[];
    characterArcs: Map<string, CharacterArcStatus>;
    narrativeGoals: string[];
}

export interface SuggestionPriorities {
    immediate: ContentSuggestion[];
    high: ContentSuggestion[];
    medium: ContentSuggestion[];
    low: ContentSuggestion[];
} 