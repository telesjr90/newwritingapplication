"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DecisionAnalyzer = void 0;
class DecisionAnalyzer {
    constructor() {
        this.decisionPatterns = this.initializePatterns();
        this.factorWeights = this.initializeWeights();
    }
    async trackDecisionProcesses(character) {
        const decisions = await this.extractDecisions(character);
        return this.analyzeProcesses(decisions);
    }
    async extractDecisions(character) {
        const scenes = character.getScenes();
        const decisions = [];
        for (const scene of scenes) {
            const sceneDecisions = await this.identifyDecisions(scene, character);
            decisions.push(...sceneDecisions);
        }
        return this.enrichDecisionData(decisions);
    }
    analyzeProcesses(decisions) {
        return decisions.map(decision => ({
            decision,
            factors: this.identifyDecisionFactors(decision),
            reasoning: this.analyzeReasoning(decision),
            outcome: this.evaluateOutcome(decision),
            impact: this.assessImpact(decision)
        }));
    }
    identifyDecisionFactors(decision) {
        const factors = [];
        // Analyze internal factors
        factors.push(...this.analyzeInternalFactors(decision));
        // Analyze external factors
        factors.push(...this.analyzeExternalFactors(decision));
        // Calculate factor weights
        return this.weightFactors(factors, decision.context);
    }
    analyzeReasoning(decision) {
        return {
            logic: this.evaluateLogic(decision),
            emotion: this.evaluateEmotionalInfluence(decision),
            intuition: this.evaluateIntuition(decision),
            constraints: this.identifyConstraints(decision)
        };
    }
}
exports.DecisionAnalyzer = DecisionAnalyzer;
