export interface StructuralAnalysis {
    patterns: StructuralPatternAnalysis;
    beats: BeatAnalysis;
    arcs: ArcAnalysis;
    tension: TensionAnalysis;
}

export interface StructuralPatternAnalysis {
    identified: StructuralPattern[];
    effectiveness: Map<string, number>;
    variations: PatternVariation[];
    metrics: {
        coherence: number;
        innovation: number;
        consistency: number;
    };
}

export interface BeatAnalysis {
    sequence: StoryBeat[];
    pacing: {
        beatDensity: number[];
        rhythmPattern: RhythmPattern[];
        timing: BeatTiming[];
    };
    quality: {
        impact: number;
        necessity: number;
        execution: number;
    };
    relationships: {
        causal: BeatConnection[];
        thematic: BeatConnection[];
        emotional: BeatConnection[];
    };
}

export interface ArcAnalysis {
    main: {
        structure: ArcStructure;
        progression: ArcProgression;
        resolution: ArcResolution;
    };
    subplots: SubplotAnalysis[];
    integration: {
        connections: ArcConnection[];
        harmony: number;
        complexity: number;
    };
    metrics: {
        balance: number;
        coherence: number;
        satisfaction: number;
    };
}

export interface TensionAnalysis {
    curve: {
        points: TensionPoint[];
        patterns: TensionPattern[];
        predictions: TensionPrediction[];
    };
    distribution: {
        density: number[];
        peaks: Peak[];
        valleys: Valley[];
    };
    dynamics: {
        buildRate: number[];
        releaseRate: number[];
        sustainment: number[];
    };
    effectiveness: {
        engagement: number;
        pacing: number;
        resolution: number;
    };
} 