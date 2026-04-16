export interface DetailedCharacterContext {
    individual: IndividualAnalysis;
    relationships: RelationshipAnalysis;
    group: GroupAnalysis;
    influence: InfluenceAnalysis;
}

export interface IndividualAnalysis {
    arc: {
        current: ArcStage;
        progression: ArcProgression[];
        completion: number;
        momentum: number;
    };
    development: {
        growth: GrowthMetric[];
        challenges: Challenge[];
        opportunities: Opportunity[];
        risks: Risk[];
    };
    psychology: {
        state: PsychologicalState;
        changes: PsychologicalChange[];
        patterns: BehaviorPattern[];
        triggers: EmotionalTrigger[];
    };
    motivation: {
        primary: Motivation;
        secondary: Motivation[];
        conflicts: MotivationConflict[];
        strength: number;
    };
}

export interface RelationshipAnalysis {
    connections: {
        direct: Relationship[];
        indirect: IndirectConnection[];
        potential: PotentialConnection[];
    };
    dynamics: {
        current: RelationshipDynamic[];
        history: DynamicChange[];
        tensions: RelationalTension[];
    };
    influence: {
        given: InfluenceMetric[];
        received: InfluenceMetric[];
        balance: number;
    };
    patterns: {
        recurring: RelationshipPattern[];
        emerging: RelationshipPattern[];
        problematic: RelationshipIssue[];
    };
}

export interface GroupAnalysis {
    formations: {
        current: GroupFormation[];
        potential: PotentialGroup[];
        dissolved: DissolvedGroup[];
    };
    dynamics: {
        power: PowerDynamic[];
        cohesion: number;
        conflicts: GroupConflict[];
        alliances: Alliance[];
    };
    roles: {
        formal: FormalRole[];
        informal: InformalRole[];
        emerging: EmergingRole[];
    };
    evolution: {
        stages: GroupStage[];
        trends: GroupTrend[];
        predictions: GroupPrediction[];
    };
}

export interface InfluenceAnalysis {
    network: {
        nodes: InfluenceNode[];
        connections: InfluenceConnection[];
        centrality: Map<string, number>;
    };
    power: {
        distribution: PowerDistribution;
        shifts: PowerShift[];
        balance: PowerBalance;
    };
    impact: {
        direct: ImpactMetric[];
        indirect: ImpactMetric[];
        cumulative: number;
    };
    potential: {
        opportunities: InfluenceOpportunity[];
        risks: InfluenceRisk[];
        predictions: InfluencePrediction[];
    };
} 