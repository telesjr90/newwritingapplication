export interface ConflictDetectionResult {
    conflicts: Conflict[];
    patterns: ConflictPattern[];
    resolutions: ConflictResolution[];
    metrics: ConflictMetrics;
}

export interface Conflict {
    id: string;
    type: ConflictType;
    participants: ConflictParticipant[];
    intensity: number;  // 0-100
    progression: ConflictProgression[];
    status: ConflictStatus;
}

export type ConflictType = {
    primary: 'internal' | 'external' | 'philosophical';
    subtype: string;
    dramaticaElement?: string;
};

export interface ConflictParticipant {
    name: string;
    role: 'initiator' | 'recipient' | 'catalyst' | 'resolver';
    stake: string;
    motivation: string;
    emotionalState: EmotionalState;
}

export interface ConflictProgression {
    stage: 'initiation' | 'escalation' | 'crisis' | 'climax' | 'resolution';
    sceneReference: string;
    intensity: number;
    keyEvents: string[];
    emotionalImpact: EmotionalImpact[];
}

export interface ConflictPattern {
    type: string;
    frequency: number;
    effectiveness: number;  // 0-100
    relatedConflicts: string[];  // Conflict IDs
    dramaticaSignificance: string;
}

export interface ConflictResolution {
    conflictId: string;
    type: 'complete' | 'partial' | 'unresolved';
    quality: number;  // 0-100
    impact: ResolutionImpact;
    consequences: string[];
}

export interface ConflictMetrics {
    overallIntensity: number;  // 0-100
    complexityScore: number;   // 0-100
    resolutionRate: number;    // 0-100
    patternDiversity: number;  // 0-100
    dramaticaAlignment: number; // 0-100
} 