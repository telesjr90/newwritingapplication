"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StructuralAnalyzer = void 0;
class StructuralAnalyzer {
    constructor() {
        this.patternAnalyzer = new StructuralPatternAnalyzer();
        this.beatAnalyzer = new BeatAnalyzer();
        this.arcAnalyzer = new ArcAnalyzer();
        this.tensionAnalyzer = new TensionAnalyzer();
    }
    async analyzeStructure(story) {
        const [patterns, beats, arcs, tension] = await Promise.all([
            this.analyzePatterns(story),
            this.analyzeBeats(story),
            this.analyzeArcs(story),
            this.analyzeTension(story)
        ]);
        return {
            patterns,
            beats,
            arcs,
            tension
        };
    }
    async analyzePatterns(story) {
        const patterns = await this.patternAnalyzer.identifyPatterns(story);
        const effectiveness = this.patternAnalyzer.evaluateEffectiveness(patterns);
        const variations = this.patternAnalyzer.findVariations(patterns);
        return {
            identified: patterns,
            effectiveness,
            variations,
            metrics: this.calculatePatternMetrics(patterns, variations)
        };
    }
    async analyzeBeats(story) {
        const sequence = await this.beatAnalyzer.extractBeatSequence(story);
        const pacing = this.beatAnalyzer.analyzePacing(sequence);
        const quality = this.beatAnalyzer.evaluateQuality(sequence);
        const relationships = await this.beatAnalyzer.analyzeRelationships(sequence);
        return {
            sequence,
            pacing,
            quality,
            relationships
        };
    }
    async analyzeArcs(story) {
        const mainArc = await this.arcAnalyzer.analyzeMainArc(story);
        const subplots = await this.arcAnalyzer.analyzeSubplots(story);
        const integration = this.arcAnalyzer.analyzeIntegration(mainArc, subplots);
        return {
            main: mainArc,
            subplots,
            integration,
            metrics: this.calculateArcMetrics(mainArc, subplots, integration)
        };
    }
}
exports.StructuralAnalyzer = StructuralAnalyzer;
