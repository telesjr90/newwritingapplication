import { 
    AnalysisContext, 
    AnalysisOptions, 
    DramaticaAnalysis,
    PatternAnalysis,
    CharacterAnalysis,
    ThemeAnalysis,
    AnalysisSuggestions,
    AnalysisValidation,
    CacheConfig
} from '../../types/dramatica';

import { QuadAnalyzer } from './elements/QuadAnalyzer';
import { DramaticaPrompts } from './prompts/DramaticaPrompts';
import { LLaMAModel } from '../../ml/LLaMAModel';

export class DramaticaProcessor {
    private quadAnalyzer: QuadAnalyzer;
    private prompts: DramaticaPrompts;
    private model: LLaMAModel;
    private cache: Map<string, CachedAnalysis>;

    constructor(
        model: LLaMAModel,
        cacheConfig?: CacheConfig
    ) {
        this.model = model;
        this.quadAnalyzer = new QuadAnalyzer();
        this.prompts = new DramaticaPrompts();
        this.cache = new Map();
    }

    async analyzeText(
        text: string,
        context?: AnalysisContext,
        options?: AnalysisOptions
    ): Promise<DramaticaAnalysis> {
        const cacheKey = this.generateCacheKey(text, context, options);
        const cachedResult = this.cache.get(cacheKey);

        if (cachedResult && !this.isCacheExpired(cachedResult)) {
            return cachedResult.analysis;
        }

        try {
            const patterns = await this.analyzeQuadPatterns(text, context);
            const dynamicPairs = await this.analyzeDynamicPairs(text, patterns);
            const throughlines = await this.analyzeThroughlinePatterns(text, patterns);

            const analysis: DramaticaAnalysis = {
                patterns,
                dynamicPairs,
                throughlines,
                validation: await this.validateAnalysisResults({
                    patterns,
                    dynamicPairs,
                    throughlines
                })
            };

            this.cacheAnalysis(cacheKey, analysis);
            return analysis;
        } catch (error) {
            throw this.handleAnalysisError(error);
        }
    }

    async analyzeQuadPatterns(
        text: string,
        context?: AnalysisContext
    ): Promise<PatternAnalysis> {
        const prompt = this.prompts.generateQuadAnalysisPrompt(text, context);
        const response = await this.model.generate(prompt);
        const patterns = this.quadAnalyzer.analyzeQuadProgression(response);
        
        return {
            quadPatterns: patterns,
            relationships: await this.quadAnalyzer.mapElementRelationships(patterns),
            validation: await this.quadAnalyzer.validateQuadStructure(patterns)
        };
    }

    async analyzeDynamicPairs(
        text: string,
        patterns: PatternAnalysis
    ): Promise<DynamicPairAnalysis> {
        const prompt = this.prompts.generateDynamicPairPrompt(text, patterns);
        const response = await this.model.generate(prompt);
        
        return {
            pairs: this.extractDynamicPairs(response),
            interactions: this.analyzePairInteractions(response),
            progression: this.analyzePairProgression(response)
        };
    }

    async analyzeThroughlinePatterns(
        text: string,
        patterns: PatternAnalysis
    ): Promise<ThroughlineAnalysis> {
        const prompt = this.prompts.generateThroughlinePrompt(text, patterns);
        const response = await this.model.generate(prompt);
        
        return {
            mainThroughline: this.extractMainThroughline(response),
            subThroughlines: this.extractSubThroughlines(response),
            intersections: this.analyzeThroughlineIntersections(response)
        };
    }

    async validateAnalysisResults(
        analysis: Partial<DramaticaAnalysis>
    ): Promise<AnalysisValidation> {
        const validationIssues = [];
        const validationWarnings = [];

        // Validate patterns
        if (analysis.patterns) {
            const patternValidation = await this.quadAnalyzer.validateQuadStructure(
                analysis.patterns.quadPatterns
            );
            validationIssues.push(...patternValidation.issues);
            validationWarnings.push(...patternValidation.warnings);
        }

        // Validate dynamic pairs
        if (analysis.dynamicPairs) {
            const pairValidation = this.validateDynamicPairs(analysis.dynamicPairs);
            validationIssues.push(...pairValidation.issues);
            validationWarnings.push(...pairValidation.warnings);
        }

        // Validate throughlines
        if (analysis.throughlines) {
            const throughlineValidation = this.validateThroughlines(analysis.throughlines);
            validationIssues.push(...throughlineValidation.issues);
            validationWarnings.push(...throughlineValidation.warnings);
        }

        return {
            isValid: validationIssues.length === 0,
            issues: validationIssues,
            warnings: validationWarnings
        };
    }

    private generateCacheKey(
        text: string,
        context?: AnalysisContext,
        options?: AnalysisOptions
    ): string {
        return `${text.slice(0, 100)}_${JSON.stringify(context)}_${JSON.stringify(options)}`;
    }

    private isCacheExpired(cachedResult: CachedAnalysis): boolean {
        const expirationTime = 1000 * 60 * 60; // 1 hour
        return Date.now() - cachedResult.timestamp > expirationTime;
    }

    private cacheAnalysis(key: string, analysis: DramaticaAnalysis): void {
        this.cache.set(key, {
            analysis,
            timestamp: Date.now()
        });
    }

    private handleAnalysisError(error: any): Error {
        console.error('Analysis error:', error);
        return new Error(`Analysis failed: ${error.message}`);
    }
}

interface CachedAnalysis {
    analysis: DramaticaAnalysis;
    timestamp: number;
}
