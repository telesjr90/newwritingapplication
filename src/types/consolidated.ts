/**
 * Consolidated type definitions for the entire system
 */

export interface ConsolidatedAnalysis {
    dramatica: {
        throughlines: {
            overall: ThroughlineAnalysis;
            main: ThroughlineAnalysis;
            impact: ThroughlineAnalysis;
            subjective: ThroughlineAnalysis;
        };
        elements: StoryElement[];
        confidence: number;
    };
    characters: Character[];
    relationships: Relationship[];
    metadata: {
        processingTime: number;
        timestamp: string;
        version: string;
    };
}

export interface ThroughlineAnalysis {
    domain: 'Universe' | 'Physics' | 'Psychology' | 'Mind';
    concern: string;
    issue: string;
    problem: string;
    solution: string;
    confidence: number;
}

export interface StoryElement {
    id: string;
    type: 'character' | 'plot' | 'theme';
    description: string;
    dramaticaType: string;
    confidence: number;
}

export interface Character {
    id: string;
    name: string;
    role?: {
        type: 'protagonist' | 'antagonist' | 'guardian' | 'contagonist';
        confidence: number;
    };
    characteristics: string[];
    relationships: string[];
}

export interface Relationship {
    id: string;
    type: 'conflict' | 'alliance' | 'romantic' | 'mentorship';
    characters: [string, string];
    strength: number;
    description: string;
} 