import {
    EnhancedResolutionMetrics,
    EffectivenessMetrics,
    ImpactMetrics,
    NarrativeMetrics,
    CharacterMetrics,
    DramaticMetrics
} from '@/utils/types/resolutionMetrics';

export class ResolutionMetricsCalculator {
    private emotionAnalyzer: EmotionAnalyzer;
    private narrativeAnalyzer: NarrativeAnalyzer;
    private dramaticaMapper: DramaticaMapper;

    constructor() {
        this.emotionAnalyzer = new EmotionAnalyzer();
        this.narrativeAnalyzer = new NarrativeAnalyzer();
        this.dramaticaMapper = new DramaticaMapper();
    }

    async calculateMetrics(
        resolution: Resolution,
        pathway: ResolutionPathway,
        impact: ResolutionImpact,
        context: StoryContext
    ): Promise<EnhancedResolutionMetrics> {
        return {
            effectiveness: await this.calculateEffectiveness(resolution, pathway),
            impact: await this.calculateImpact(resolution, impact, context),
            narrative: this.calculateNarrativeMetrics(resolution, context),
            character: await this.calculateCharacterMetrics(resolution, impact),
            dramatic: this.calculateDramaticMetrics(resolution, pathway)
        };
    }

    private async calculateEffectiveness(
        resolution: Resolution,
        pathway: ResolutionPathway
    ): Promise<EffectivenessMetrics> {
        const components = await this.evaluateComponents(resolution, pathway);
        const contextualFactors = this.evaluateContextualFactors(resolution, pathway);

        return {
            overall: this.calculateOverallEffectiveness(components, contextualFactors),
            components,
            contextualFactors
        };
    }

    private async evaluateComponents(
        resolution: Resolution,
        pathway: ResolutionPathway
    ): Promise<EffectivenessMetrics['components']> {
        return {
            logicalCoherence: this.evaluateLogicalCoherence(resolution, pathway),
            emotionalSatisfaction: await this.evaluateEmotionalSatisfaction(resolution),
            thematicRelevance: this.evaluateThematicRelevance(resolution),
            narrativeTension: this.evaluateNarrativeTension(pathway),
            pacing: this.evaluatePacing(pathway)
        };
    }

    private calculateDramaticMetrics(
        resolution: Resolution,
        pathway: ResolutionPathway
    ): DramaticMetrics {
        return {
            tension: this.calculateTensionMetrics(resolution, pathway),
            conflict: this.calculateConflictMetrics(resolution),
            dramaticaAlignment: this.calculateDramaticaAlignment(resolution)
        };
    }
} 
