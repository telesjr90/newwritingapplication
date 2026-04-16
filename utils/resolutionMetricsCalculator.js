"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResolutionMetricsCalculator = void 0;
class ResolutionMetricsCalculator {
    constructor() {
        this.emotionAnalyzer = new EmotionAnalyzer();
        this.narrativeAnalyzer = new NarrativeAnalyzer();
        this.dramaticaMapper = new DramaticaMapper();
    }
    async calculateMetrics(resolution, pathway, impact, context) {
        return {
            effectiveness: await this.calculateEffectiveness(resolution, pathway),
            impact: await this.calculateImpact(resolution, impact, context),
            narrative: this.calculateNarrativeMetrics(resolution, context),
            character: await this.calculateCharacterMetrics(resolution, impact),
            dramatic: this.calculateDramaticMetrics(resolution, pathway)
        };
    }
    async calculateEffectiveness(resolution, pathway) {
        const components = await this.evaluateComponents(resolution, pathway);
        const contextualFactors = this.evaluateContextualFactors(resolution, pathway);
        return {
            overall: this.calculateOverallEffectiveness(components, contextualFactors),
            components,
            contextualFactors
        };
    }
    async evaluateComponents(resolution, pathway) {
        return {
            logicalCoherence: this.evaluateLogicalCoherence(resolution, pathway),
            emotionalSatisfaction: await this.evaluateEmotionalSatisfaction(resolution),
            thematicRelevance: this.evaluateThematicRelevance(resolution),
            narrativeTension: this.evaluateNarrativeTension(pathway),
            pacing: this.evaluatePacing(pathway)
        };
    }
    calculateDramaticMetrics(resolution, pathway) {
        return {
            tension: this.calculateTensionMetrics(resolution, pathway),
            conflict: this.calculateConflictMetrics(resolution),
            dramaticaAlignment: this.calculateDramaticaAlignment(resolution)
        };
    }
}
exports.ResolutionMetricsCalculator = ResolutionMetricsCalculator;
