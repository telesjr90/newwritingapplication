export interface StoryContextAnalysis {
    narrative: NarrativeContext;
    thematic: ThematicContext;
    structural: StructuralContext;
    character: CharacterContext;
}

export interface NarrativeContext {
    phase: {
        current: StoryPhase;
        progress: number;  // 0-100
        momentum: number;  // -100 to 100
        transitions: PhaseTransition[];
    };
    threads: {
        active: PlotThread[];
        resolved: PlotThread[];
        pending: PlotThread[];
        dependencies: ThreadDependency[];
    };
    pacing: {
        current: PacingLevel;
        history: PacingPoint[];
        recommendations: PacingAdjustment[];
    };
}

export interface ThematicContext {
    themes: {
        primary: Theme[];
        secondary: Theme[];
        emerging: Theme[];
        relationships: ThemeRelationship[];
    };
    development: {
        strength: Map<string, number>;
        consistency: Map<string, number>;
        evolution: ThemeEvolution[];
    };
    conflicts: {
        thematic: ThematicConflict[];
        resolution: ThematicResolution[];
    };
}

export interface StructuralContext {
    beats: {
        completed: StoryBeat[];
        upcoming: StoryBeat[];
        missing: StoryBeat[];
    };
    arcs: {
        main: StoryArc;
        subplots: StoryArc[];
        intersections: ArcIntersection[];
    };
    tension: {
        current: number;
        peaks: TensionPoint[];
        valleys: TensionPoint[];
        progression: TensionCurve;
    };
}

export interface CharacterContext {
    arcs: Map<string, DetailedCharacterArc>;
    relationships: CharacterRelationshipMap;
    dynamics: {
        conflicts: CharacterConflict[];
        alliances: CharacterAlliance[];
        changes: RelationshipChange[];
    };
    development: {
        individual: Map<string, DevelopmentStatus>;
        group: GroupDynamics[];
        potential: DevelopmentOpportunity[];
    };
} 