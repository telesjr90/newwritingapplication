import {
    StructuralAnalysis,
    StructuralPatternAnalysis,
    BeatAnalysis,
    ArcAnalysis,
    TensionAnalysis
} from '@/utils/types/structuralAnalysis';

export class StructuralAnalyzer {
    private patternAnalyzer: StructuralPatternAnalyzer;
    private beatAnalyzer: BeatAnalyzer;
    private arcAnalyzer: ArcAnalyzer;
    private tensionAnalyzer: TensionAnalyzer;

    constructor() {
        this.patternAnalyzer = new StructuralPatternAnalyzer();
        this.beatAnalyzer = new BeatAnalyzer();
        this.arcAnalyzer = new ArcAnalyzer();
        this.tensionAnalyzer = new TensionAnalyzer();
    }

    async analyzeStructure(story: Story): Promise<StructuralAnalysis> {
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

    private async analyzePatterns(story: Story): Promise<StructuralPatternAnalysis> {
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

    private async analyzeBeats(story: Story): Promise<BeatAnalysis> {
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

    private async analyzeArcs(story: Story): Promise<ArcAnalysis> {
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
