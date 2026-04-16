import {
    ImpactAssessment,
    DirectImpact,
    IndirectImpact,
    CascadingEffects,
    SystemicEffects,
    ImpactPredictions
} from '@/utils/types/impactAssessment';

export class ImpactAnalyzer {
    private directAnalyzer: DirectImpactAnalyzer;
    private indirectAnalyzer: IndirectImpactAnalyzer;
    private cascadeAnalyzer: CascadeAnalyzer;
    private systemicAnalyzer: SystemicAnalyzer;
    private predictionEngine: ImpactPredictionEngine;

    constructor() {
        this.directAnalyzer = new DirectImpactAnalyzer();
        this.indirectAnalyzer = new IndirectImpactAnalyzer();
        this.cascadeAnalyzer = new CascadeAnalyzer();
        this.systemicAnalyzer = new SystemicAnalyzer();
        this.predictionEngine = new ImpactPredictionEngine();
    }

    async analyzeImpact(
        relationships: EnhancedDomainRelationship[],
        context: StoryContext
    ): Promise<ImpactAssessment> {
        const direct = await this.analyzeDirect(relationships, context);
        const indirect = await this.analyzeIndirect(direct, relationships);
        const cascading = this.analyzeCascadingEffects(direct, indirect);
        const systemic = await this.analyzeSystemicEffects(
            relationships,
            direct,
            indirect,
            cascading
        );
        const predictions = this.predictImpacts(
            direct,
            indirect,
            cascading,
            systemic
        );

        return {
            direct,
            indirect,
            cascading,
            systemic,
            predictions
        };
    }

    private async analyzeDirect(
        relationships: EnhancedDomainRelationship[],
        context: StoryContext
    ): Promise<DirectImpact> {
        return this.directAnalyzer.analyze(relationships, context);
    }

    private async analyzeIndirect(
        direct: DirectImpact,
        relationships: EnhancedDomainRelationship[]
    ): Promise<IndirectImpact> {
        return this.indirectAnalyzer.analyze(direct, relationships);
    }

    private analyzeCascadingEffects(
        direct: DirectImpact,
        indirect: IndirectImpact
    ): CascadingEffects {
        return this.cascadeAnalyzer.analyze(direct, indirect);
    }

    private async analyzeSystemicEffects(
        relationships: EnhancedDomainRelationship[],
        direct: DirectImpact,
        indirect: IndirectImpact,
        cascading: CascadingEffects
    ): Promise<SystemicEffects> {
        return this.systemicAnalyzer.analyze(
            relationships,
            direct,
            indirect,
            cascading
        );
    }
} 
