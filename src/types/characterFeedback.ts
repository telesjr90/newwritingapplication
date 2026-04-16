export interface CharacterFeedback {
    character: string;
    overall: OverallFeedback;
    development: DevelopmentFeedback;
    relationships: RelationshipFeedback[];
    suggestions: CharacterSuggestion[];
}

export interface OverallFeedback {
    score: number;  // 0-100
    strengths: string[];
    weaknesses: string[];
    consistencyIssues: string[];
}

export interface DevelopmentFeedback {
    arcProgress: number;  // 0-100
    keyMoments: {
        scene: string;
        impact: number;
        description: string;
    }[];
    missingElements: string[];
}

export interface RelationshipFeedback {
    otherCharacter: string;
    dynamicStrength: number;  // 0-100
    conflictQuality: number;  // 0-100
    suggestedImprovements: string[];
}

export interface CharacterSuggestion {
    type: 'arc' | 'motivation' | 'conflict' | 'relationship';
    suggestion: string;
    priority: 'high' | 'medium' | 'low';
    context: string;
} 