"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArcAnalyzer = void 0;
class ArcAnalyzer {
    constructor() {
        this.structureAnalyzer = new ArcStructureAnalyzer();
        this.progressionTracker = new ArcProgressionTracker();
        this.resolutionAnalyzer = new ArcResolutionAnalyzer();
    }
    async analyzeMainArc(story) {
        const structure = await this.analyzeArcStructure(story);
        const progression = this.trackArcProgression(structure);
        const resolution = await this.analyzeResolution(story, structure);
        return {
            structure,
            progression,
            resolution
        };
    }
    async analyzeArcStructure(story) {
        const keyPoints = await this.structureAnalyzer.identifyKeyPoints(story);
        const segments = this.structureAnalyzer.defineSegments(keyPoints);
        const patterns = this.structureAnalyzer.analyzePatterns(segments);
        return {
            keyPoints,
            segments,
            patterns,
            coherence: this.evaluateStructuralCoherence(segments, patterns)
        };
    }
    trackArcProgression(structure) {
        const stages = this.progressionTracker.identifyStages(structure);
        const momentum = this.progressionTracker.calculateMomentum(stages);
        const completion = this.progressionTracker.assessCompletion(stages);
        return {
            stages,
            momentum,
            completion,
            metrics: this.calculateProgressionMetrics(stages, momentum)
        };
    }
    async analyzeSubplots(story) {
        const subplots = await this.identifySubplots(story);
        return Promise.all(subplots.map(async (subplot) => {
            const structure = await this.analyzeSubplotStructure(subplot);
            const integration = this.analyzeSubplotIntegration(subplot, story);
            return {
                id: subplot.id,
                structure,
                integration,
                effectiveness: this.evaluateSubplotEffectiveness(structure, integration)
            };
        }));
    }
}
exports.ArcAnalyzer = ArcAnalyzer;
