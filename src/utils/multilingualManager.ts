import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';
import { ErrorHandler } from '@/utils/errorHandler';
import { UserExperienceManager } from '@/utils/userExperienceManager';
import { ExternalToolsManager } from '@/utils/externalToolsManager';
import { WritingStyleAnalyzer } from '@/utils/writingStyleAnalyzer';
import { EnhancedGrammarChecker } from '@/utils/enhancedGrammarChecker';

interface LanguageConfig {
    code: string;
    name: string;
    nativeName: string;
    direction: 'ltr' | 'rtl';
    enabled: boolean;
    supportLevel: 'full' | 'partial' | 'basic';
    features: {
        grammar: boolean;
        style: boolean;
        spellcheck: boolean;
        suggestions: boolean;
        translation: boolean;
    };
    resources: {
        dictionary?: string;
        thesaurus?: string;
        grammarRules?: string;
        styleGuide?: string;
    };
}

interface TranslationMemory {
    sourceText: string;
    targetText: string;
    sourceLanguage: string;
    targetLanguage: string;
    context?: string;
    domain?: string;
    timestamp: number;
    quality: number;
}

interface LocalizationStrings {
    [key: string]: {
        [language: string]: string;
    };
}

interface LanguageDetectionResult {
    detectedLanguage: string;
    confidence: number;
    alternatives: Array<{
        language: string;
        confidence: number;
    }>;
}

interface MultilingualAnalysis {
    sourceLanguage: string;
    targetLanguage: string;
    grammarResults?: Awaited<ReturnType<typeof EnhancedGrammarChecker.prototype.analyzeGrammar>>;
    styleResults?: Awaited<ReturnType<typeof WritingStyleAnalyzer.prototype.analyzeDocument>>;
    translationSuggestions?: Array<{
        original: string;
        translation: string;
        alternatives: string[];
        confidence: number;
        context?: string;
    }>;
    culturalConsiderations?: Array<{
        type: 'idiom' | 'reference' | 'custom' | 'format';
        description: string;
        suggestion: string;
        severity: 'info' | 'warning' | 'critical';
    }>;
}

export class MultilingualManager {
    private static instance: MultilingualManager;
    private readonly errorHandler: ErrorHandler;
    private readonly userExperience: UserExperienceManager;
    private readonly externalTools: ExternalToolsManager;
    private readonly styleAnalyzer: WritingStyleAnalyzer;
    private readonly grammarChecker: EnhancedGrammarChecker;
    private readonly supportedLanguages: Map<string, LanguageConfig> = new Map();
    private readonly translationMemory: Map<string, TranslationMemory[]> = new Map();
    private readonly localizationStrings: LocalizationStrings = {};
    private readonly culturalPatterns: Map<string, Array<{
        pattern: RegExp | string;
        type: 'idiom' | 'reference' | 'custom' | 'format';
        description: string;
        suggestion: string;
        severity: 'info' | 'warning' | 'critical';
    }>> = new Map();

    private constructor() {
        this.errorHandler = ErrorHandler.getInstance();
        this.userExperience = UserExperienceManager.getInstance();
        this.externalTools = ExternalToolsManager.getInstance();
        this.styleAnalyzer = WritingStyleAnalyzer.getInstance();
        this.grammarChecker = EnhancedGrammarChecker.getInstance();
        this.initializeLanguages();
        this.initializeCulturalPatterns();
    }

    static getInstance(): MultilingualManager {
        if (!MultilingualManager.instance) {
            MultilingualManager.instance = new MultilingualManager();
        }
        return MultilingualManager.instance;
    }

    private initializeLanguages(): void {
        // English
        this.supportedLanguages.set('en', {
            code: 'en',
            name: 'English',
            nativeName: 'English',
            direction: 'ltr',
            enabled: true,
            supportLevel: 'full',
            features: {
                grammar: true,
                style: true,
                spellcheck: true,
                suggestions: true,
                translation: true
            },
            resources: {
                dictionary: 'https://api.dictionary.com/v3',
                thesaurus: 'https://api.thesaurus.com/v3',
                grammarRules: 'en-grammar-rules.json',
                styleGuide: 'en-style-guide.json'
            }
        });

        // Spanish
        this.supportedLanguages.set('es', {
            code: 'es',
            name: 'Spanish',
            nativeName: 'Español',
            direction: 'ltr',
            enabled: true,
            supportLevel: 'full',
            features: {
                grammar: true,
                style: true,
                spellcheck: true,
                suggestions: true,
                translation: true
            },
            resources: {
                dictionary: 'https://api.rae.es/v3',
                grammarRules: 'es-grammar-rules.json',
                styleGuide: 'es-style-guide.json'
            }
        });

        // French
        this.supportedLanguages.set('fr', {
            code: 'fr',
            name: 'French',
            nativeName: 'Français',
            direction: 'ltr',
            enabled: true,
            supportLevel: 'full',
            features: {
                grammar: true,
                style: true,
                spellcheck: true,
                suggestions: true,
                translation: true
            },
            resources: {
                dictionary: 'https://api.larousse.fr/v3',
                grammarRules: 'fr-grammar-rules.json',
                styleGuide: 'fr-style-guide.json'
            }
        });

        // German
        this.supportedLanguages.set('de', {
            code: 'de',
            name: 'German',
            nativeName: 'Deutsch',
            direction: 'ltr',
            enabled: true,
            supportLevel: 'full',
            features: {
                grammar: true,
                style: true,
                spellcheck: true,
                suggestions: true,
                translation: true
            },
            resources: {
                dictionary: 'https://api.duden.de/v3',
                grammarRules: 'de-grammar-rules.json',
                styleGuide: 'de-style-guide.json'
            }
        });

        // Arabic
        this.supportedLanguages.set('ar', {
            code: 'ar',
            name: 'Arabic',
            nativeName: 'العربية',
            direction: 'rtl',
            enabled: true,
            supportLevel: 'partial',
            features: {
                grammar: true,
                style: false,
                spellcheck: true,
                suggestions: true,
                translation: true
            },
            resources: {
                dictionary: 'https://api.arabdictionary.com/v3',
                grammarRules: 'ar-grammar-rules.json'
            }
        });

        // Chinese (Simplified)
        this.supportedLanguages.set('zh', {
            code: 'zh',
            name: 'Chinese (Simplified)',
            nativeName: '简体中文',
            direction: 'ltr',
            enabled: true,
            supportLevel: 'partial',
            features: {
                grammar: true,
                style: false,
                spellcheck: true,
                suggestions: true,
                translation: true
            },
            resources: {
                dictionary: 'https://api.zdic.net/v3',
                grammarRules: 'zh-grammar-rules.json'
            }
        });
    }

    private initializeCulturalPatterns(): void {
        // English cultural patterns
        this.culturalPatterns.set('en', [
            {
                pattern: /piece of cake/gi,
                type: 'idiom',
                description: 'This is an informal idiom meaning "very easy"',
                suggestion: 'Consider using "straightforward" or "simple" in formal contexts',
                severity: 'info'
            },
            {
                pattern: /(MM\/DD\/YYYY|MM-DD-YYYY)/,
                type: 'format',
                description: 'US date format may not be suitable for international audience',
                suggestion: 'Consider using ISO format (YYYY-MM-DD) for international content',
                severity: 'warning'
            }
        ]);

        // Spanish cultural patterns
        this.culturalPatterns.set('es', [
            {
                pattern: /tomar el pelo/gi,
                type: 'idiom',
                description: 'This idiom means "to pull someone\'s leg" in English',
                suggestion: 'Consider using a more formal expression in professional contexts',
                severity: 'info'
            }
        ]);

        // French cultural patterns
        this.culturalPatterns.set('fr', [
            {
                pattern: /avoir le cafard/gi,
                type: 'idiom',
                description: 'This idiom means "to be depressed" in English',
                suggestion: 'Consider using "être déprimé" in formal contexts',
                severity: 'info'
            }
        ]);
    }

    async analyzeMultilingualText(
        text: string,
        sourceLanguage?: string,
        targetLanguage: string = 'en'
    ): Promise<MultilingualAnalysis> {
        const measurementId = 'multilingual-analysis';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Detect language if not provided
            const detectedLanguage = sourceLanguage || await this.detectLanguage(text);
            const sourceConfig = this.supportedLanguages.get(detectedLanguage);
            const targetConfig = this.supportedLanguages.get(targetLanguage);

            if (!sourceConfig || !targetConfig) {
                throw new Error('Unsupported language combination');
            }

            const analysis: MultilingualAnalysis = {
                sourceLanguage: detectedLanguage,
                targetLanguage
            };

            // Perform grammar analysis if supported
            if (sourceConfig.features.grammar) {
                analysis.grammarResults = await this.grammarChecker.analyzeGrammar(text, {
                    documentType: 'technical',
                    audience: 'general',
                    formality: 'formal',
                    locale: detectedLanguage
                });
            }

            // Perform style analysis if supported
            if (sourceConfig.features.style) {
                analysis.styleResults = await this.styleAnalyzer.analyzeDocument(
                    'temp_id',
                    text,
                    {
                        formality: 0.7,
                        complexity: 0.5,
                        tone: ['neutral', 'professional']
                    }
                );
            }

            // Get translation suggestions
            if (sourceConfig.features.translation && targetConfig.features.translation) {
                const translationResult = await this.externalTools.translateText(
                    text,
                    detectedLanguage,
                    targetLanguage
                );

                analysis.translationSuggestions = [{
                    original: text,
                    translation: translationResult.translatedText,
                    alternatives: translationResult.alternatives || [],
                    confidence: translationResult.confidence
                }];
            }

            // Add cultural considerations
            analysis.culturalConsiderations = this.analyzeCulturalPatterns(
                text,
                detectedLanguage,
                targetLanguage
            );

            // Track analysis completion
            this.userExperience.trackUserAction('system', {
                type: 'multilingual_analysis',
                successful: true,
                context: {
                    sourceLanguage: detectedLanguage,
                    targetLanguage,
                    hasGrammar: !!analysis.grammarResults,
                    hasStyle: !!analysis.styleResults,
                    hasTranslation: !!analysis.translationSuggestions
                }
            });

            logger.info('Completed multilingual analysis', {
                sourceLanguage: detectedLanguage,
                targetLanguage,
                features: {
                    grammar: !!analysis.grammarResults,
                    style: !!analysis.styleResults,
                    translation: !!analysis.translationSuggestions
                }
            });

            return analysis;

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'MultilingualManager',
                operation: 'analyzeMultilingualText',
                timestamp: Date.now()
            });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private async detectLanguage(text: string): Promise<string> {
        // In a real implementation, this would use a language detection service
        // For now, return a mock result
        return 'en';
    }

    private analyzeCulturalPatterns(
        text: string,
        sourceLanguage: string,
        targetLanguage: string
    ): MultilingualAnalysis['culturalConsiderations'] {
        const considerations: NonNullable<MultilingualAnalysis['culturalConsiderations']> = [];
        const patterns = this.culturalPatterns.get(sourceLanguage) || [];

        for (const pattern of patterns) {
            if (typeof pattern.pattern === 'string') {
                if (text.includes(pattern.pattern)) {
                    considerations.push({
                        type: pattern.type,
                        description: pattern.description,
                        suggestion: pattern.suggestion,
                        severity: pattern.severity
                    });
                }
            } else if (pattern.pattern instanceof RegExp) {
                if (pattern.pattern.test(text)) {
                    considerations.push({
                        type: pattern.type,
                        description: pattern.description,
                        suggestion: pattern.suggestion,
                        severity: pattern.severity
                    });
                }
            }
        }

        return considerations;
    }

    getLanguageConfig(languageCode: string): LanguageConfig | undefined {
        return this.supportedLanguages.get(languageCode);
    }

    getSupportedLanguages(): LanguageConfig[] {
        return Array.from(this.supportedLanguages.values());
    }

    addTranslationToMemory(
        sourceText: string,
        targetText: string,
        sourceLanguage: string,
        targetLanguage: string,
        context?: string,
        quality: number = 1
    ): void {
        const key = `${sourceLanguage}-${targetLanguage}`;
        const memory = this.translationMemory.get(key) || [];

        memory.push({
            sourceText,
            targetText,
            sourceLanguage,
            targetLanguage,
            context,
            timestamp: Date.now(),
            quality
        });

        this.translationMemory.set(key, memory);
    }

    findInTranslationMemory(
        text: string,
        sourceLanguage: string,
        targetLanguage: string,
        threshold: number = 0.8
    ): TranslationMemory | undefined {
        const key = `${sourceLanguage}-${targetLanguage}`;
        const memory = this.translationMemory.get(key) || [];

        // In a real implementation, this would use fuzzy matching
        return memory.find(entry => entry.sourceText === text && entry.quality >= threshold);
    }

    getLocalizedString(key: string, language: string): string {
        return this.localizationStrings[key]?.[language] || key;
    }
} 
