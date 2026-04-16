import { apiClient } from './client';
import { cacheService } from '../cache/service';
import { logger } from '../logging/logger';
import { 
    DramaticaAnalysis,
    ThroughlineAnalysis,
    StoryStructure,
    StoryPoint
} from '../types/dramatica';

export class DramaticaApi {
    private static readonly CACHE_PREFIX = 'dramatica:';
    private static readonly CACHE_TTL = 30 * 60 * 1000; // 30 minutes

    static async analyzeThroughlines(text: string): Promise<Record<string, ThroughlineAnalysis>> {
        const cacheKey = `${this.CACHE_PREFIX}throughlines:${this.hashText(text)}`;
        
        try {
            // Check cache
            const cached = await cacheService.get(cacheKey);
            if (cached) return cached;

            // Perform analysis
            const result = await apiClient.post<Record<string, ThroughlineAnalysis>>(
                '/dramatica/throughlines',
                { text }
            );

            // Cache result
            await cacheService.set(cacheKey, result, this.CACHE_TTL);
            return result;

        } catch (error) {
            logger.error('Throughline analysis failed', { error });
            throw new DramaticaAnalysisError('Failed to analyze throughlines', error as Error);
        }
    }

    static async validateStoryStructure(structure: StoryStructure): Promise<{
        isValid: boolean;
        issues: string[];
    }> {
        try {
            return await apiClient.post('/dramatica/validate', { structure });
        } catch (error) {
            logger.error('Structure validation failed', { error });
            throw new DramaticaAnalysisError('Failed to validate structure', error as Error);
        }
    }

    static async getStoryElements(text: string): Promise<{
        points: StoryPoint[];
        themes: string[];
    }> {
        const cacheKey = `${this.CACHE_PREFIX}elements:${this.hashText(text)}`;

        try {
            const cached = await cacheService.get(cacheKey);
            if (cached) return cached;

            const result = await apiClient.post('/dramatica/elements', { text });
            await cacheService.set(cacheKey, result, this.CACHE_TTL);
            return result;
        } catch (error) {
            logger.error('Elements analysis failed', { error });
            throw new DramaticaAnalysisError('Failed to get story elements', error as Error);
        }
    }

    private static hashText(text: string): string {
        return Buffer.from(text).toString('base64');
    }
}

export class DramaticaAnalysisError extends Error {
    constructor(message: string, public originalError: Error) {
        super(message);
        this.name = 'DramaticaAnalysisError';
    }
} 