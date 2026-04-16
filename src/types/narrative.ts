import { DramaticaQuad, Throughline, StoryPoint } from '@/types/dramatica';
import { CharacterNode } from '@/types/character';

export interface Point {
    id: string;
    content: string;
    position: number;
}

export interface Plotline {
    id: string;
    title: string;
    points: Point[];
    description: string;
}

export interface Theme {
    id: string;
    name: string;
    strength: number;
    references: any[];
}

export interface PlotPoint {
    id: string;
    description: string;
    type: string;
    importance: number;
}

export interface NarrativeResult {
    characters: CharacterNode[];
    themes: Theme[];
    plotPoints: PlotPoint[];
}

export interface StoryDynamics {
    pacing: 'slow' | 'moderate' | 'fast';
    tension: 'rising' | 'falling' | 'steady';
    complexity: 'low' | 'medium' | 'high';
}

export interface NarrativeAnalysis {
    themes: ThemeData[];
    dynamics: StoryDynamics;
    timestamp: number;
    throughlines: Record<string, any>;
    characters: CharacterNode[];
    storyPoints: Record<string, any>;
    conflicts: EnhancedConflict[];
}

export interface ThemeData {
    name: string;
    strength: number;
    occurrences: number;
    connections: string[];
}

export interface DramaticaNarrativeAnalysis {
    structure: {
        throughlines: Record<string, Throughline>;
        quad: DramaticaQuad;
        coherence: number;
    };
    characters: CharacterAnalysis[];
    themes: ThemeData[];
    dynamics: StoryDynamics & {
        dramaticaAlignment: number;
        throughlineBalance: number;
    };
}

export interface ConflictPattern {
    type: string;
    frequency: number;
    resolution: {
        pattern: string;
        effectiveness: number;
    };
    progression: {
        stage: string;
        intensity: number;
    }[];
}

export interface EnhancedConflict {
    id: string;
    description: string;
    status: string;
    resolution?: string;
    patterns: ConflictPattern[];
    throughlineImpact: {
        overall: number;
        main: number;
        impact: number;
        relationship: number;
    };
    storyPoints: {
        goal: number;
        requirements: number;
        consequences: number;
    };
}

export interface DramaticaPattern {
    type: string;
    elements: string[];
    throughlineImpact: Record<string, number>;
    progression: Array<{
        phase: string;
        value: number;
        signpost: string;
    }>;
    characteristics: {
        intensity: number;
        complexity: number;
        resolution: number;
        throughlineAlignment: number;
        dramaticFunction: string;
        quad: DramaticaQuad;
    };
}