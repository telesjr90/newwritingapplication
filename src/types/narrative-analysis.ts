export interface StoryPoint {
    id: string;
    type: 'problem' | 'solution' | 'goal' | 'consequence' | 'requirement' | 'forewarning' | 'catalyst' | 'inhibitor';
    content: string;
    confidence: number;
    position: {
        start: number;
        end: number;
    };
    evidence: string[];
    impact: number;
}

export interface CharacterJourney {
    id: string;
    characterId: string;
    states: Array<{
        id: string;
        type: 'motivation' | 'conflict' | 'decision' | 'action' | 'outcome';
        content: string;
        timestamp: number;
        position: {
            start: number;
            end: number;
        };
        impact: number;
    }>;
    transitions: Array<{
        id: string;
        from: string;
        to: string;
        trigger: string;
        impact: number;
    }>;
}

export interface Throughline {
    id: string;
    type: 'main' | 'character' | 'theme';
    points: Array<{
        id: string;
        content: string;
        position: {
            start: number;
            end: number;
        };
        connections: Array<{
            targetId: string;
            type: 'causes' | 'influences' | 'parallels';
            strength: number;
        }>;
    }>;
    progression: {
        start: number;
        end: number;
        milestones: Array<{
            id: string;
            position: number;
            description: string;
            significance: number;
        }>;
    };
}

export interface Theme {
    id: string;
    name: string;
    description: string;
    confidence: number;
    occurrences: Array<{
        id: string;
        content: string;
        position: {
            start: number;
            end: number;
        };
        type: 'explicit' | 'implicit';
        strength: number;
    }>;
    connections: Array<{
        targetId: string;
        type: 'reinforces' | 'contrasts' | 'develops';
        strength: number;
    }>;
}

export interface PlotConsistency {
    id: string;
    type: 'timeline' | 'causality' | 'character' | 'setting';
    description: string;
    severity: number;
    locations: Array<{
        start: number;
        end: number;
        context: string;
    }>;
    suggestions: string[];
}

export interface NarrativeAnalysisResult {
    storyPoints: StoryPoint[];
    characterJourneys: CharacterJourney[];
    throughlines: Throughline[];
    themes: Theme[];
    consistency: {
        issues: PlotConsistency[];
        score: number;
        metrics: {
            timelineCoherence: number;
            causalityStrength: number;
            characterConsistency: number;
            settingConsistency: number;
        };
    };
}

export interface NarrativeAnalysisOptions {
    includeCharacterJourneys: boolean;
    includeThroughlines: boolean;
    includeThemes: boolean;
    checkConsistency: boolean;
    minConfidence: number;
    maxStoryPoints: number;
}

export interface INarrativeAnalyzer {
    analyzeNarrative(
        text: string,
        options: NarrativeAnalysisOptions
    ): Promise<NarrativeAnalysisResult>;

    extractStoryPoints(
        text: string,
        options: Pick<NarrativeAnalysisOptions, 'minConfidence' | 'maxStoryPoints'>
    ): Promise<StoryPoint[]>;

    analyzeCharacterJourneys(
        text: string,
        characterIds: string[]
    ): Promise<CharacterJourney[]>;

    analyzeThroughlines(
        text: string,
        storyPoints: StoryPoint[]
    ): Promise<Throughline[]>;

    extractThemes(
        text: string,
        options: Pick<NarrativeAnalysisOptions, 'minConfidence'>
    ): Promise<Theme[]>;

    checkConsistency(
        text: string,
        context: {
            storyPoints: StoryPoint[];
            characterJourneys: CharacterJourney[];
            throughlines: Throughline[];
        }
    ): Promise<NarrativeAnalysisResult['consistency']>;
} 