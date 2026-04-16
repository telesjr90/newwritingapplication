export class ArcAnalyzer {
    private structureAnalyzer: ArcStructureAnalyzer;
    private progressionTracker: ArcProgressionTracker;
    private resolutionAnalyzer: ArcResolutionAnalyzer;

    constructor() {
        this.structureAnalyzer = new ArcStructureAnalyzer();
        this.progressionTracker = new ArcProgressionTracker();
        this.resolutionAnalyzer = new ArcResolutionAnalyzer();
    }

    async analyzeMainArc(story: Story): Promise<MainArcAnalysis> {
        const structure = await this.analyzeArcStructure(story);
        const progression = this.trackArcProgression(structure);
        const resolution = await this.analyzeResolution(story, structure);

        return {
            structure,
            progression,
            resolution
        };
    }

    private async analyzeArcStructure(story: Story): Promise<ArcStructure> {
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

    private trackArcProgression(structure: ArcStructure): ArcProgression {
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

    async analyzeSubplots(story: Story): Promise<SubplotAnalysis[]> {
        const subplots = await this.identifySubplots(story);
        
        return Promise.all(subplots.map(async subplot => {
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