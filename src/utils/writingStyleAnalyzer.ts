import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';
import { ErrorHandler } from '@/utils/errorHandler';
import { UserExperienceManager } from '@/utils/userExperienceManager';

interface StyleMetrics {
    readabilityScore: number;
    averageSentenceLength: number;
    averageWordLength: number;
    vocabularyComplexity: number;
    passiveVoiceRatio: number;
    sentimentScore: number;
    formalityScore: number;
    coherenceScore: number;
    toneIndicators: Map<string, number>;
}

interface StyleSuggestion {
    id: string;
    type: 'readability' | 'clarity' | 'tone' | 'structure' | 'vocabulary';
    severity: 'suggestion' | 'recommendation' | 'warning';
    location: {
        startLine: number;
        endLine: number;
        startChar: number;
        endChar: number;
    };
    message: string;
    improvement: string;
    examples: string[];
    category: string;
    impact: number; // 0-1 score indicating potential improvement impact
}

interface StyleAnalysis {
    documentId: string;
    timestamp: number;
    metrics: StyleMetrics;
    suggestions: StyleSuggestion[];
    targetStyle?: {
        formality: number;
        complexity: number;
        tone: string[];
    };
    summary: {
        strengths: string[];
        weaknesses: string[];
        overallScore: number;
    };
}

interface VocabularyEnhancement {
    original: string;
    suggestions: Array<{
        word: string;
        context: string;
        formalityLevel: number;
        frequency: number;
        register: 'formal' | 'informal' | 'technical' | 'casual';
    }>;
}

export class WritingStyleAnalyzer {
    private static instance: WritingStyleAnalyzer;
    private readonly errorHandler: ErrorHandler;
    private readonly userExperience: UserExperienceManager;
    private readonly analysisCache: Map<string, StyleAnalysis> = new Map();
    private readonly vocabularyDatabase: Map<string, Set<string>> = new Map();
    private readonly stylePatterns: Map<string, RegExp[]> = new Map();

    private constructor() {
        this.errorHandler = ErrorHandler.getInstance();
        this.userExperience = UserExperienceManager.getInstance();
        this.initializeStylePatterns();
        this.loadVocabularyDatabase();
    }

    static getInstance(): WritingStyleAnalyzer {
        if (!WritingStyleAnalyzer.instance) {
            WritingStyleAnalyzer.instance = new WritingStyleAnalyzer();
        }
        return WritingStyleAnalyzer.instance;
    }

    private initializeStylePatterns(): void {
        this.stylePatterns.set('passive_voice', [
            /\b(?:am|is|are|was|were|be|been|being)\b\s+\w+ed\b/gi,
            /\b(?:has|have|had)\b\s+\w+\s+\w+ed\b/gi
        ]);

        this.stylePatterns.set('complex_words', [
            /\w{13,}/g,
            /\b(?:therefore|furthermore|consequently|nevertheless)\b/gi
        ]);

        this.stylePatterns.set('sentence_starters', [
            /\.\s+(?:However|Moreover|Furthermore|Additionally)/g
        ]);

        this.stylePatterns.set('redundant_phrases', [
            /\b(?:absolutely essential|advance planning|basic fundamentals)\b/gi
        ]);
    }

    private loadVocabularyDatabase(): void {
        // In a real implementation, this would load from a comprehensive vocabulary database
        // For now, we'll initialize with some basic categories
        this.vocabularyDatabase.set('formal', new Set([
            'utilize', 'implement', 'facilitate', 'demonstrate', 'establish'
        ]));

        this.vocabularyDatabase.set('technical', new Set([
            'algorithm', 'methodology', 'framework', 'infrastructure', 'paradigm'
        ]));

        this.vocabularyDatabase.set('casual', new Set([
            'get', 'use', 'show', 'help', 'make'
        ]));
    }

    analyzeDocument(
        documentId: string,
        content: string,
        targetStyle?: StyleAnalysis['targetStyle']
    ): StyleAnalysis {
        const measurementId = 'style-analysis';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const metrics = this.calculateStyleMetrics(content);
            const suggestions = this.generateStyleSuggestions(content, metrics, targetStyle);

            const analysis: StyleAnalysis = {
                documentId,
                timestamp: Date.now(),
                metrics,
                suggestions,
                targetStyle,
                summary: this.generateStyleSummary(metrics, suggestions)
            };

            this.analysisCache.set(documentId, analysis);

            // Track analysis completion
            this.userExperience.trackUserAction('system', {
                type: 'style_analysis',
                successful: true,
                context: {
                    documentId,
                    suggestionCount: suggestions.length,
                    overallScore: analysis.summary.overallScore
                }
            });

            logger.info('Completed style analysis', {
                documentId,
                suggestionCount: suggestions.length,
                overallScore: analysis.summary.overallScore
            });

            return analysis;

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'WritingStyleAnalyzer',
                operation: 'analyzeDocument',
                timestamp: Date.now()
            });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private calculateStyleMetrics(content: string): StyleMetrics {
        const sentences = content.split(/[.!?]+/);
        const words = content.split(/\s+/);

        const readabilityScore = this.calculateReadabilityScore(content);
        const passiveVoiceCount = this.countPatternMatches('passive_voice', content);

        return {
            readabilityScore,
            averageSentenceLength: words.length / sentences.length,
            averageWordLength: content.length / words.length,
            vocabularyComplexity: this.calculateVocabularyComplexity(words),
            passiveVoiceRatio: passiveVoiceCount / sentences.length,
            sentimentScore: this.analyzeSentiment(content),
            formalityScore: this.calculateFormalityScore(words),
            coherenceScore: this.analyzeCoherence(sentences),
            toneIndicators: this.analyzeTone(content)
        };
    }

    private calculateReadabilityScore(content: string): number {
        // Implement Flesch-Kincaid or similar readability scoring
        // This is a simplified placeholder implementation
        const sentences = content.split(/[.!?]+/);
        const words = content.split(/\s+/);
        const syllables = this.countSyllables(content);

        return 206.835 - 1.015 * (words.length / sentences.length) 
                      - 84.6 * (syllables / words.length);
    }

    private countSyllables(text: string): number {
        // Simplified syllable counting algorithm
        return text.toLowerCase()
                  .replace(/[^aeiouy]/g, '')
                  .length;
    }

    private calculateVocabularyComplexity(words: string[]): number {
        let complexWords = 0;
        for (const word of words) {
            if (this.isComplexWord(word)) {
                complexWords++;
            }
        }
        return complexWords / words.length;
    }

    private isComplexWord(word: string): boolean {
        return word.length > 6 || this.countSyllables(word) > 2;
    }

    private analyzeSentiment(content: string): number {
        // Implement sentiment analysis
        // This is a simplified placeholder implementation
        const positiveWords = new Set(['good', 'great', 'excellent', 'amazing']);
        const negativeWords = new Set(['bad', 'poor', 'terrible', 'awful']);

        const words = content.toLowerCase().split(/\s+/);
        let score = 0;

        for (const word of words) {
            if (positiveWords.has(word)) {score += 1;}
            if (negativeWords.has(word)) {score -= 1;}
        }

        return Math.tanh(score / words.length);
    }

    private calculateFormalityScore(words: string[]): number {
        let formalWords = 0;
        const formalVocabulary = this.vocabularyDatabase.get('formal')!;
        const casualVocabulary = this.vocabularyDatabase.get('casual')!;

        for (const word of words) {
            if (formalVocabulary.has(word.toLowerCase())) {formalWords++;}
            if (casualVocabulary.has(word.toLowerCase())) {formalWords--;}
        }

        return (formalWords / words.length + 1) / 2; // Normalize to 0-1
    }

    private analyzeCoherence(sentences: string[]): number {
        let coherenceScore = 0;
        const transitionWords = new Set([
            'however', 'therefore', 'furthermore', 'moreover',
            'consequently', 'additionally', 'similarly', 'conversely'
        ]);

        for (let i = 1; i < sentences.length; i++) {
            const words = sentences[i].toLowerCase().split(/\s+/);
            if (words.some(word => transitionWords.has(word))) {
                coherenceScore++;
            }
        }

        return coherenceScore / sentences.length;
    }

    private analyzeTone(content: string): Map<string, number> {
        const toneIndicators = new Map<string, number>();
        const tonePatterns = new Map<string, RegExp[]>([
            ['formal', [/\b(?:therefore|consequently|furthermore)\b/gi]],
            ['casual', [/\b(?:basically|kind of|sort of)\b/gi]],
            ['confident', [/\b(?:certainly|definitely|clearly)\b/gi]],
            ['tentative', [/\b(?:perhaps|maybe|possibly)\b/gi]]
        ]);

        for (const [tone, patterns] of tonePatterns) {
            let count = 0;
            for (const pattern of patterns) {
                count += (content.match(pattern) || []).length;
            }
            toneIndicators.set(tone, count);
        }

        return toneIndicators;
    }

    private countPatternMatches(patternKey: string, content: string): number {
        const patterns = this.stylePatterns.get(patternKey) || [];
        let count = 0;

        for (const pattern of patterns) {
            count += (content.match(pattern) || []).length;
        }

        return count;
    }

    private generateStyleSuggestions(
        content: string,
        metrics: StyleMetrics,
        targetStyle?: StyleAnalysis['targetStyle']
    ): StyleSuggestion[] {
        const suggestions: StyleSuggestion[] = [];

        // Check readability
        if (metrics.readabilityScore < 60) {
            suggestions.push({
                id: `readability_${Date.now()}`,
                type: 'readability',
                severity: 'recommendation',
                location: { startLine: 1, endLine: 1, startChar: 0, endChar: 0 },
                message: 'Text may be difficult to read',
                improvement: 'Consider simplifying sentence structure and vocabulary',
                examples: ['Break long sentences into shorter ones', 'Use simpler words'],
                category: 'readability',
                impact: 0.8
            });
        }

        // Check passive voice usage
        if (metrics.passiveVoiceRatio > 0.3) {
            suggestions.push({
                id: `passive_${Date.now()}`,
                type: 'clarity',
                severity: 'suggestion',
                location: { startLine: 1, endLine: 1, startChar: 0, endChar: 0 },
                message: 'High usage of passive voice',
                improvement: 'Convert passive voice to active voice where possible',
                examples: [
                    'Passive: "The report was written"',
                    'Active: "John wrote the report"'
                ],
                category: 'voice',
                impact: 0.6
            });
        }

        // Add more suggestion types based on metrics and target style
        if (targetStyle && metrics.formalityScore < targetStyle.formality) {
            suggestions.push({
                id: `formality_${Date.now()}`,
                type: 'tone',
                severity: 'recommendation',
                location: { startLine: 1, endLine: 1, startChar: 0, endChar: 0 },
                message: 'Text is less formal than target style',
                improvement: 'Use more formal vocabulary and sentence structures',
                examples: [
                    'Informal: "get" → Formal: "obtain"',
                    'Informal: "show" → Formal: "demonstrate"'
                ],
                category: 'formality',
                impact: 0.7
            });
        }

        return suggestions;
    }

    private generateStyleSummary(
        metrics: StyleMetrics,
        suggestions: StyleSuggestion[]
    ): StyleAnalysis['summary'] {
        const strengths: string[] = [];
        const weaknesses: string[] = [];

        // Analyze readability
        if (metrics.readabilityScore > 60) {
            strengths.push('Good overall readability');
        } else {
            weaknesses.push('Could improve readability');
        }

        // Analyze sentence structure
        if (metrics.averageSentenceLength < 25) {
            strengths.push('Well-balanced sentence length');
        } else {
            weaknesses.push('Sentences may be too long');
        }

        // Analyze passive voice usage
        if (metrics.passiveVoiceRatio < 0.2) {
            strengths.push('Effective use of active voice');
        } else {
            weaknesses.push('High usage of passive voice');
        }

        // Calculate overall score
        const overallScore = this.calculateOverallScore(metrics, suggestions);

        return {
            strengths,
            weaknesses,
            overallScore
        };
    }

    private calculateOverallScore(
        metrics: StyleMetrics,
        suggestions: StyleSuggestion[]
    ): number {
        // Weight different factors to calculate overall score
        const weights = {
            readability: 0.3,
            coherence: 0.2,
            formality: 0.2,
            suggestions: 0.3
        };

        const readabilityScore = Math.min(100, Math.max(0, metrics.readabilityScore)) / 100;
        const coherenceScore = metrics.coherenceScore;
        const formalityScore = metrics.formalityScore;
        const suggestionImpact = 1 - (suggestions.reduce((sum, s) => sum + s.impact, 0) / suggestions.length || 0);

        return weights.readability * readabilityScore +
               weights.coherence * coherenceScore +
               weights.formality * formalityScore +
               weights.suggestions * suggestionImpact;
    }

    suggestVocabularyEnhancements(word: string, context: string): VocabularyEnhancement {
        const suggestions: VocabularyEnhancement['suggestions'] = [];

        // Check formal alternatives
        const formalWords = this.vocabularyDatabase.get('formal');
        if (formalWords) {
            for (const alternative of formalWords) {
                if (this.isContextuallyAppropriate(word, alternative, context)) {
                    suggestions.push({
                        word: alternative,
                        context: this.generateUsageExample(alternative),
                        formalityLevel: 0.8,
                        frequency: this.getWordFrequency(alternative),
                        register: 'formal'
                    });
                }
            }
        }

        // Check technical alternatives
        const technicalWords = this.vocabularyDatabase.get('technical');
        if (technicalWords) {
            for (const alternative of technicalWords) {
                if (this.isContextuallyAppropriate(word, alternative, context)) {
                    suggestions.push({
                        word: alternative,
                        context: this.generateUsageExample(alternative),
                        formalityLevel: 0.9,
                        frequency: this.getWordFrequency(alternative),
                        register: 'technical'
                    });
                }
            }
        }

        return {
            original: word,
            suggestions: suggestions.sort((a, b) => b.formalityLevel - a.formalityLevel)
        };
    }

    private isContextuallyAppropriate(
        original: string,
        suggestion: string,
        context: string
    ): boolean {
        // In a real implementation, this would use more sophisticated
        // natural language processing to determine contextual appropriateness
        return true;
    }

    private generateUsageExample(word: string): string {
        // In a real implementation, this would generate contextually
        // appropriate example sentences
        return `Example usage of "${word}"`;
    }

    private getWordFrequency(word: string): number {
        // In a real implementation, this would return actual frequency data
        return Math.random();
    }

    getCachedAnalysis(documentId: string): StyleAnalysis | undefined {
        return this.analysisCache.get(documentId);
    }

    clearCache(documentId?: string): void {
        if (documentId) {
            this.analysisCache.delete(documentId);
        } else {
            this.analysisCache.clear();
        }
    }
} 
