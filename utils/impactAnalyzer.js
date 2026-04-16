"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImpactAnalyzer = void 0;
class ImpactAnalyzer {
    constructor() {
        this.directAnalyzer = new DirectImpactAnalyzer();
        this.indirectAnalyzer = new IndirectImpactAnalyzer();
        this.cascadeAnalyzer = new CascadeAnalyzer();
        this.systemicAnalyzer = new SystemicAnalyzer();
        this.predictionEngine = new ImpactPredictionEngine();
    }
    async analyzeImpact(relationships, context) {
        const direct = await this.analyzeDirect(relationships, context);
        const indirect = await this.analyzeIndirect(direct, relationships);
        const cascading = this.analyzeCascadingEffects(direct, indirect);
        const systemic = await this.analyzeSystemicEffects(relationships, direct, indirect, cascading);
        const predictions = this.predictImpacts(direct, indirect, cascading, systemic);
        return {
            direct,
            indirect,
            cascading,
            systemic,
            predictions
        };
    }
    async analyzeDirect(relationships, context) {
        return this.directAnalyzer.analyze(relationships, context);
    }
    async analyzeIndirect(direct, relationships) {
        return this.indirectAnalyzer.analyze(direct, relationships);
    }
    analyzeCascadingEffects(direct, indirect) {
        return this.cascadeAnalyzer.analyze(direct, indirect);
    }
    async analyzeSystemicEffects(relationships, direct, indirect, cascading) {
        return this.systemicAnalyzer.analyze(relationships, direct, indirect, cascading);
    }
}
exports.ImpactAnalyzer = ImpactAnalyzer;
