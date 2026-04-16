export interface PatternLibrary {
    interaction: InteractionPatternSet;
    transformation: TransformationPatternSet;
    resonance: ResonancePatternSet;
    evolution: EvolutionPatternSet;
}

export interface InteractionPatternSet {
    direct: {
        support: SupportPattern[];
        conflict: ConflictPattern[];
        catalyst: CatalystPattern[];
        inhibitor: InhibitorPattern[];
    };
    indirect: {
        influence: InfluencePattern[];
        ripple: RipplePattern[];
        echo: EchoPattern[];
    };
    composite: {
        chain: ChainPattern[];
        web: WebPattern[];
        cycle: CyclePattern[];
    };
}

export interface TransformationPatternSet {
    structural: {
        merge: MergePattern[];
        split: SplitPattern[];
        inversion: InversionPattern[];
    };
    dynamic: {
        escalation: EscalationPattern[];
        dissolution: DissolutionPattern[];
        metamorphosis: MetamorphosisPattern[];
    };
    thematic: {
        reflection: ReflectionPattern[];
        counterpoint: CounterpointPattern[];
        synthesis: SynthesisPattern[];
    };
}

export interface ResonancePatternSet {
    thematic: {
        parallel: ParallelPattern[];
        contrast: ContrastPattern[];
        harmony: HarmonyPattern[];
    };
    emotional: {
        amplification: AmplificationPattern[];
        modulation: ModulationPattern[];
        resolution: ResolutionPattern[];
    };
    structural: {
        mirror: MirrorPattern[];
        fractal: FractalPattern[];
        symmetry: SymmetryPattern[];
    };
}

export interface EvolutionPatternSet {
    progression: {
        linear: LinearProgressionPattern[];
        cyclical: CyclicalPattern[];
        spiral: SpiralPattern[];
    };
    transformation: {
        gradual: GradualTransformationPattern[];
        sudden: SuddenTransformationPattern[];
        cascading: CascadingPattern[];
    };
    resolution: {
        convergence: ConvergencePattern[];
        divergence: DivergencePattern[];
        synthesis: SynthesisPattern[];
    };
} 