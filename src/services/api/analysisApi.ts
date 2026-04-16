import { DramaticaEngine } from '@/services/api/analysis/dramatica/engine';
import { cacheService } from '@/services/api/cache/service';
import { logger } from '@/services/api/logging/logger';
import { EnhancedAnalysisResult, AnalysisOptions } from '@/services/api/types/analysis';
import { DramaticaAnalysis } from '@/services/api/types/dramatica';

export class AnalysisApi {
    private static readonly dramaticaEngine = new DramaticaEngine();

    static async analyzeText(
        text: string,
        options: AnalysisOptions = {}
    ): Promise<EnhancedAnalysisResult> {
        const cacheKey = this.getCacheKey(text, options);
        
        try {
            // Check cache
            const cached = await cacheService.get(cacheKey);
            if (cached) {return cached;}

            // Perform comprehensive analysis
            const [basicAnalysis, dramaticaAnalysis] = await Promise.all([
                this.performBasicAnalysis(text, options),
                this.performDramaticaAnalysis(text, options)
            ]);

            const result = {
                ...basicAnalysis,
                dramatica: dramaticaAnalysis,
                timestamp: new Date().toISOString()
            };

            // Cache results
            await cacheService.set(cacheKey, result);
            return result;

        } catch (error) {
            logger.error('Analysis failed', { error, text: text.substring(0, 100) });
            throw new AnalysisError('Failed to analyze text', error as Error);
        }
    }

    private static getCacheKey(text: string, options: AnalysisOptions): string {
        return `analysis:${Buffer.from(text).toString('base64')}:${JSON.stringify(options)}`;
    }

    private static async performBasicAnalysis(text: string, options: AnalysisOptions) {
        // Basic text analysis implementation
        return {
            wordCount: text.split(/\s+/).length,
            sentiment: await this.analyzeSentiment(text),
            language: this.detectLanguage(text)
        };
    }

    private static async performDramaticaAnalysis(
        text: string,
        options: AnalysisOptions
    ): Promise<DramaticaAnalysis> {
        return await this.dramaticaEngine.analyze(text);
    }
} 
