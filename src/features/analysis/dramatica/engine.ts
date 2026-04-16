import { 
    DramaticaAnalysis, 
    ThroughlineAnalysis, 
    StoryStructure,
    DramaticaDomain 
} from '@/features/analysis/dramatica/types/dramatica';
import { performanceMonitor } from '@/features/analysis/dramatica/monitoring/performance';
import { logger } from '@/features/analysis/dramatica/logging/logger';

export class DramaticaEngine {
    private readonly throughlineAnalyzer: ThroughlineAnalyzer;
    private readonly structureAnalyzer: StructureAnalyzer;

    constructor() {
        this.throughlineAnalyzer = new ThroughlineAnalyzer();
        this.structureAnalyzer = new StructureAnalyzer();
    }

    @performanceMonitor('dramatica-analysis')
    async analyze(text: string): Promise<DramaticaAnalysis> {
        try {
            const startTime = Date.now();

            const [throughlines, structure] = await Promise.all([
                this.analyzeThroughlines(text),
                this.analyzeStructure(text)
            ]);

            return {
                throughlines,
                structure,
                elements: await this.extractNarrativeElements(text),
                metadata: {
                    version: '1.0',
                    timestamp: new Date().toISOString(),
                    processingTime: Date.now() - startTime
                }
            };
        } catch (error) {
            logger.error('Dramatica analysis failed', { error });
            throw new DramaticaAnalysisError('Analysis failed', error as Error);
        }
    }

    private async analyzeThroughlines(text: string): Promise<Record<ThroughlineType, ThroughlineAnalysis>> {
        return this.throughlineAnalyzer.analyze(text);
    }

    private async analyzeStructure(text: string): Promise<StoryStructure> {
        return this.structureAnalyzer.analyze(text);
    }

    private async extractNarrativeElements(text: string): Promise<NarrativeElements> {
        // Implementation for narrative elements extraction
        return {
            themes: [],
            conflicts: [],
            resolutions: []
        };
    }
} 
