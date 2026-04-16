export interface DomainRelationshipAnalysis {
    relationships: EnhancedDomainRelationship[];
    patterns: RelationshipPattern[];
    dynamics: RelationshipDynamics;
    impact: SystemicImpact;
}

export interface EnhancedDomainRelationship {
    id: string;
    domains: [string, string];
    type: RelationshipType;
    characteristics: {
        strength: number;  // 0-100
        stability: number; // 0-100
        mutuality: number; // 0-100
        complexity: number; // 0-100
    };
    interactions: {
        direct: InteractionPattern[];
        indirect: InteractionPattern[];
        catalysts: string[];  // Domain IDs
        inhibitors: string[]; // Domain IDs
    };
    evolution: {
        stages: EvolutionStage[];
        trajectory: EvolutionTrajectory;
        triggers: EvolutionTrigger[];
    };
}

export interface RelationshipPattern {
    type: string;
    frequency: number;
    significance: number;  // 0-100
    domains: Set<string>;  // Domain IDs
    characteristics: {
        stability: number;
        influence: number;
        resonance: number;
    };
    manifestations: {
        story: StoryManifestation[];
        character: CharacterManifestation[];
        theme: ThemeManifestation[];
    };
}

export interface RelationshipDynamics {
    flows: DynamicFlow[];
    tensions: TensionPoint[];
    resolutions: ResolutionPath[];
    equilibrium: {
        state: EquilibriumState;
        stability: number;
        disruptions: Disruption[];
    };
}

export interface SystemicImpact {
    story: {
        structure: StructuralImpact;
        progression: ProgressionImpact;
        resolution: ResolutionImpact;
    };
    characters: {
        individual: Map<string, CharacterImpact>;
        group: GroupDynamicImpact[];
    };
    themes: {
        primary: ThematicImpact;
        secondary: ThematicImpact[];
        resonance: number;  // 0-100
    };
} 