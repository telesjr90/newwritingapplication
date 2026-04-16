"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CascadeAnalyzer = void 0;
class CascadeAnalyzer {
    constructor() {
        this.chainDetector = new EffectChainDetector();
        this.nodeAnalyzer = new ImpactNodeAnalyzer();
        this.propagationTracker = new PropagationTracker();
        this.outcomePredictor = new OutcomePredictor();
    }
    analyze(direct, indirect) {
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
    detectEffectChains(direct, indirect) {
        const initialEffects = this.identifyInitialEffects(direct);
        const secondaryEffects = this.mapSecondaryEffects(indirect);
        return this.chainDetector.buildChains(initialEffects, secondaryEffects);
    }
    analyzeImpactNodes(chains) {
        return this.nodeAnalyzer.analyzeNodes(chains);
    }
    trackPropagation(chains, nodes) {
        return this.propagationTracker.trackPropagation(chains, nodes);
    }
    predictOutcomes(chains, propagation) {
        return this.outcomePredictor.predictOutcomes(chains, propagation);
    }
}
exports.CascadeAnalyzer = CascadeAnalyzer;
