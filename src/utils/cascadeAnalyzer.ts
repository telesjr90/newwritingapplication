export class CascadeAnalyzer {
    private chainDetector: EffectChainDetector;
    private nodeAnalyzer: ImpactNodeAnalyzer;
    private propagationTracker: PropagationTracker;
    private outcomePredictor: OutcomePredictor;

    constructor() {
        this.chainDetector = new EffectChainDetector();
        this.nodeAnalyzer = new ImpactNodeAnalyzer();
        this.propagationTracker = new PropagationTracker();
        this.outcomePredictor = new OutcomePredictor();
    }

    analyze(
        direct: DirectImpact,
        indirect: IndirectImpact
    ): CascadingEffects {
        const chains = this.detectEffectChains(direct, indirect);
        const nodes = this.analyzeImpactNodes(chains);
        const propagation = this.trackPropagation(chains, nodes);
        const outcomes = this.predictOutcomes(chains, propagation);

        return {
            chains,
            nodes,
            propagation,
            outcomes
        };
    }

    private detectEffectChains(
        direct: DirectImpact,
        indirect: IndirectImpact
    ): EffectChain[] {
        const initialEffects = this.identifyInitialEffects(direct);
        const secondaryEffects = this.mapSecondaryEffects(indirect);
        
        return this.chainDetector.buildChains(
            initialEffects,
            secondaryEffects
        );
    }

    private analyzeImpactNodes(chains: EffectChain[]): ImpactNode[] {
        return this.nodeAnalyzer.analyzeNodes(chains);
    }

    private trackPropagation(
        chains: EffectChain[],
        nodes: ImpactNode[]
    ): CascadingEffects['propagation'] {
        return this.propagationTracker.trackPropagation(chains, nodes);
    }

    private predictOutcomes(
        chains: EffectChain[],
        propagation: CascadingEffects['propagation']
    ): CascadingEffects['outcomes'] {
        return this.outcomePredictor.predictOutcomes(chains, propagation);
    }
} 