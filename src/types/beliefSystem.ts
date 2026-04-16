export interface BeliefSystemStructure {
    hierarchy: {
        core: {
            fundamentalBeliefs: string[];
            weight: number;
            stability: number;
        };
        supporting: {
            beliefs: string[];
            connections: string[];
            flexibility: number;
        };
    };
    networks: any[];
    conflicts: any[];
    values: {
        core: string[];
        hierarchy: string[];
        alignment: {
            beliefAlignment: number;
            behaviorAlignment: number;
            decisionAlignment: number;
        };
    };
} 