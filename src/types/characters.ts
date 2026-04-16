import { ThroughlineType } from '@/types/dramatica';

export type CharacterType = 
    | 'Protagonist' 
    | 'Antagonist' 
    | 'Guardian' 
    | 'Contagonist' 
    | 'Reason' 
    | 'Emotion' 
    | 'Sidekick' 
    | 'Skeptic'
    | 'Supporting';

export interface Character {
    id: string;
    name: string;
    description: string;
    type: CharacterType;
    dramaticaFunction?: {
        archetype: CharacterType;
        motivation: CharacterMotivation;
        methodology: string[];
        evaluationStyle: 'logical' | 'emotional';
        problemSolvingStyle: 'holistic' | 'linear';
    };
    relationships: CharacterRelationship[];
    arc: CharacterArc;
}

export interface CharacterRelationship {
    targetId: string;
    targetCharacter: string;
    type: string;
    strength: number;
    dramaticaContext?: {
        relationType: 'conflict' | 'support' | 'influence' | 'dynamic';
        dramaticaFunction: string;
        throughlineContext: ThroughlineType;
    };
}

export interface CharacterMotivation {
    primary: string;
    secondary: string[];
    dramaticaElements: string[];
    drivingForce: 'pursuit' | 'avoidance';
}

export interface CharacterArc {
    characterId: string;
    development: string[];
    connections: string[];
    dramaticaProgress?: {
        throughlineRole: ThroughlineType;
        storyPoints: string[];
    };
}

export interface CharacterAnalysis {
    character: Character;
    analysisResults: {
        arcProgress: number;
        relationshipStrength: number;
        dramaticaAlignment: number;
        consistencyScore: number;
    };
} 