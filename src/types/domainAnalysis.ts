export interface DomainAnalysis {
    primary: StoryDomain;
    secondary: StoryDomain[];
    relationships: DomainRelationship[];
    context: DomainContext;
    metrics: DomainMetrics;
}

export interface StoryDomain {
    id: string;
    type: DomainType;
    elements: DomainElement[];
    characteristics: {
        scope: 'internal' | 'external' | 'situational' | 'mental';
        nature: 'fixed' | 'fluid' | 'transformative';
        complexity: number;  // 0-100
    };
    influence: {
        strength: number;  // 0-100
        reach: string[];  // Affected story elements
        persistence: number;  // 0-100
    };
}

export interface DomainRelationship {
    domains: [string, string];  // Domain IDs
    type: 'support' | 'conflict' | 'transformation' | 'reflection';
    strength: number;  // 0-100
    dynamics: {
        interaction: InteractionPattern[];
        evolution: EvolutionPattern[];
        stability: number;  // 0-100
    };
    impact: {
        story: StoryImpact;
        character: CharacterImpact[];
        theme: ThemeImpact;
    };
}

export interface DomainContext {
    storyPhase: StoryPhase[];
    culturalContext: string[];
    genreExpectations: GenreExpectation[];
    thematicAlignment: {
        primary: string;
        supporting: string[];
        conflicts: string[];
    };
}

export interface DomainMetrics {
    coverage: number;  // 0-100
    balance: number;  // 0-100
    integration: number;  // 0-100
    effectiveness: number;  // 0-100
    consistency: DomainConsistency;
} 