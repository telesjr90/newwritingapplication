import { logger } from '@/features/analysis/logging/config';
import { performanceMonitor } from '@/features/analysis/performance/monitor';
import { EmotionDetector } from '@/analysis/engines/dramatica/emotionDetector';
import { ThemeAnalyzer } from '@/analysis/engines/dramatica/themeAnalyzer';
import { SceneAnalyzer } from '@/analysis/engines/dramatica/sceneAnalyzer';
import { MultiLevelCache } from '@/features/analysis/cache/multilevelCache';
import type { AISuggestion } from '@/features/analysis/types/ai';
import type { AnalyzedScene, ThemeAnalysis, TensionPoint } from '@/features/analysis/types/analysis';

interface SuggestionContext {
    precedingText: string;
    currentText: string;
    followingText: string;
    cursorPosition: number;
    genre?: string;
    style?: string;
    targetAudience?: string;
}

interface RequiredSuggestionOptions {
    maxSuggestions: number;
    minConfidence: number;
    focusAreas: Array<'belief' | 'value' | 'conflict' | 'relationship'>;
    contextWindow: number;
    themeThreshold: number;
    emotionThreshold: number;
}

interface BaseTheme {
    name: string;
    strength: number;
    references: string[];
}

interface Theme extends BaseTheme {
    relatedThemes: string[];
}

interface ImportedTheme extends BaseTheme {
    references: string[];
}

interface ThemeConnection {
    theme1: string;
    theme2: string;
    strength: number;
}

interface Emotion {
    emotion: string;
    intensity: number;
    context: string;
}

interface LocalTheme extends Theme {
    name: string;
    strength: number;
    references: string[];
    relatedThemes: string[];
    context: string[];
    sentiment: number;
}

interface LocalThemeConnection {
    theme1: string;
    theme2: string;
    strength: number;
    context: string;
    occurrences: number;
}

interface LocalThemeAnalysis {
    themes: LocalTheme[];
    themeConnections: LocalThemeConnection[];
    dominantThemes: string[];
    themeProgression: Array<{
        theme: string;
        position: number;
        strength: number;
    }>;
}

interface EmotionalContext {
    emotion: string;
    intensity: number;
}

interface Scene {
    startPosition: number;
    endPosition: number;
    themes: Array<{
        name: string;
        strength: number;
        context: string;
    }>;
}

interface GenreSuggestion {
    content: string;
    explanation: string;
}

type GenreSuggestions = {
    [key in 'fantasy' | 'romance' | 'thriller' | 'default']: GenreSuggestion;
};

type EmotionSuggestions = {
    [key in 'joy' | 'sadness' | 'conflict' | 'default']: GenreSuggestion;
};

const sentimentMap: { [key: string]: number } = {
    joy: 1,
    sadness: -1,
    anger: -0.8,
    fear: -0.6,
    surprise: 0.2,
    disgust: -0.7
};

export class SuggestionEngine {
    private emotionDetector: EmotionDetector;
    private themeAnalyzer: ThemeAnalyzer;
    private sceneAnalyzer: SceneAnalyzer;
    private lastAnalysis: Map<string, any>;
    private suggestionCache: MultiLevelCache;
    private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
    private readonly DEFAULT_CONTEXT_WINDOW = 500;
    private readonly THEME_CONFIDENCE_THRESHOLD = 0.6;
    private readonly EMOTION_INTENSITY_THRESHOLD = 0.7;
    private readonly DEFAULT_OPTIONS: RequiredSuggestionOptions = {
        maxSuggestions: 5,
        minConfidence: 0.7,
        focusAreas: ['belief', 'value', 'conflict', 'relationship'],
        contextWindow: this.DEFAULT_CONTEXT_WINDOW,
        themeThreshold: this.THEME_CONFIDENCE_THRESHOLD,
        emotionThreshold: this.EMOTION_INTENSITY_THRESHOLD
    };

    constructor() {
        this.emotionDetector = new EmotionDetector();
        this.themeAnalyzer = new ThemeAnalyzer();
        this.sceneAnalyzer = new SceneAnalyzer();
        this.lastAnalysis = new Map();
        this.suggestionCache = new MultiLevelCache();
    }

    async analyzeSuggestions(
        context: SuggestionContext,
        options: Partial<RequiredSuggestionOptions> = {}
    ): Promise<AISuggestion[]> {
        const measurementId = 'suggestion-analysis';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const mergedOptions: RequiredSuggestionOptions = {
                ...this.DEFAULT_OPTIONS,
                ...options
            };

            // Check cache first
            const cacheKey = this.generateCacheKey(context, mergedOptions);
            const cachedSuggestions = await this.suggestionCache.get<AISuggestion[]>(cacheKey);
            if (cachedSuggestions) {
                logger.debug('Using cached suggestions', {
                    suggestionCount: cachedSuggestions.length
                });
                return cachedSuggestions;
            }

            // Analyze current context in parallel
            const [contextAnalysis, predictiveSuggestions] = await Promise.all([
                this.analyzeContext(context),
                this.getPredictiveSuggestions(context)
            ]);

            // Generate suggestions based on analysis
            const suggestions = await this.generateSuggestions(
                contextAnalysis,
                context,
                mergedOptions
            );

            // Merge with predictive suggestions
            const mergedSuggestions = this.mergeSuggestions(
                suggestions,
                predictiveSuggestions,
                mergedOptions.maxSuggestions
            );

            // Cache results
            await this.suggestionCache.set(cacheKey, mergedSuggestions, {
                maxAge: this.CACHE_TTL
            });

            logger.debug('Suggestion analysis complete', {
                suggestionCount: mergedSuggestions.length,
                focusAreas: mergedOptions.focusAreas,
                confidence: mergedSuggestions[0]?.confidence
            });

            return mergedSuggestions;

        } catch (error) {
            logger.error('Suggestion analysis error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private async analyzeContext(context: SuggestionContext): Promise<Map<string, any>> {
        const analysis = new Map();
        const contextWindow = this.DEFAULT_CONTEXT_WINDOW;

        // Get surrounding context
        const surroundingText = this.extractSurroundingContext(context, contextWindow);

        // Run analyses in parallel with improved context
        const [emotions, themes, scene] = await Promise.all([
            this.emotionDetector.analyze(surroundingText),
            this.themeAnalyzer.analyzeThemes(surroundingText),
            this.sceneAnalyzer.analyzeScene(context.precedingText + context.currentText + context.followingText)
        ]);

        // Enhance theme analysis with context
        const enhancedThemes = this.enhanceThemeAnalysis(themes, emotions, scene);

        analysis.set('emotions', emotions);
        analysis.set('themes', enhancedThemes);
        analysis.set('scene', scene);
        analysis.set('context', {
            genre: context.genre,
            style: context.style,
            targetAudience: context.targetAudience
        });

        // Store for future reference
        this.lastAnalysis = analysis;

        return analysis;
    }

    private extractSurroundingContext(context: SuggestionContext, windowSize: number): string {
        const precedingContext = context.precedingText.slice(-windowSize);
        const followingContext = context.followingText.slice(0, windowSize);
        return precedingContext + context.currentText + followingContext;
    }

    private enhanceThemeAnalysis(
        themes: { themes: ImportedTheme[]; themeConnections: Map<string, string[]> },
        emotions: { dominantEmotions: Emotion[] },
        scene: { scenes: Scene[] }
    ): LocalThemeAnalysis {
        const enhancedThemes = themes.themes.map(theme => {
            // Get emotional context for theme
            const themeEmotions = this.getThemeEmotions(theme, emotions);
            const themeContext = this.getThemeContext(theme, scene);
            
            return {
                ...theme,
                relatedThemes: Array.from(themes.themeConnections.get(theme.name) || []),
                context: themeContext,
                sentiment: this.calculateThemeSentiment(themeEmotions)
            };
        });

        // Create enhanced theme connections
        const enhancedConnections = Array.from(themes.themeConnections.entries())
            .map(([themeKey, relatedThemes]) => 
                relatedThemes.map(relatedTheme => {
                    const connection = this.analyzeThemeConnection(themeKey, relatedTheme, scene);
                    return connection;
                })
            ).flat();

        // Identify dominant themes
        const dominantThemes = this.identifyDominantThemes(enhancedThemes);

        // Track theme progression
        const themeProgression = this.trackThemeProgression(enhancedThemes, scene);

        return {
            themes: enhancedThemes,
            themeConnections: enhancedConnections,
            dominantThemes,
            themeProgression
        };
    }

    private getThemeEmotions(theme: BaseTheme, emotions: { dominantEmotions: Emotion[] }): Emotion[] {
        return theme.references.map(ref => 
            emotions.dominantEmotions.filter(e => 
                ref.includes(e.context)
            )
        ).flat();
    }

    private getThemeContext(theme: BaseTheme, scene: { scenes: Scene[] }): string[] {
        return theme.references.map(ref => {
            const relatedScene = scene.scenes.find((s: Scene) => 
                s.startPosition <= theme.references[0].indexOf(ref) &&
                s.endPosition >= theme.references[0].indexOf(ref)
            );
            return relatedScene ? ref : '';
        }).filter(Boolean);
    }

    private calculateThemeSentiment(emotions: Emotion[]): number {
        if (!emotions.length) {return 0;}
        
        return emotions.reduce((sum, e) => 
            sum + (sentimentMap[e.emotion] || 0) * e.intensity, 0
        ) / emotions.length;
    }

    private analyzeThemeConnection(
        theme1: string,
        theme2: string,
        scene: { scenes: Scene[] }
    ): LocalThemeConnection {
        // Find scenes where both themes appear
        const sharedScenes = scene.scenes.filter(s =>
            s.themes.some(t => t.name === theme1) &&
            s.themes.some(t => t.name === theme2)
        );

        return {
            theme1,
            theme2,
            strength: sharedScenes.length / scene.scenes.length,
            context: sharedScenes[0]?.themes.find(t => 
                t.name === theme1 || t.name === theme2
            )?.context || '',
            occurrences: sharedScenes.length
        };
    }

    private identifyDominantThemes(themes: LocalTheme[]): string[] {
        return themes
            .filter((theme: LocalTheme) => theme.strength > this.THEME_CONFIDENCE_THRESHOLD)
            .sort((a: LocalTheme, b: LocalTheme) => b.strength - a.strength)
            .slice(0, 3)
            .map((theme: LocalTheme) => theme.name);
    }

    private trackThemeProgression(
        themes: LocalTheme[],
        scene: any
    ): Array<{ theme: string; position: number; strength: number }> {
        const progression = [];

        for (const theme of themes) {
            const positions = theme.references.map(ref => {
                const sceneIndex = scene.scenes.findIndex(s =>
                    s.startPosition <= theme.references[0].indexOf(ref) &&
                    s.endPosition >= theme.references[0].indexOf(ref)
                );
                return {
                    theme: theme.name,
                    position: sceneIndex,
                    strength: theme.strength
                };
            });
            progression.push(...positions);
        }

        return progression.sort((a, b) => a.position - b.position);
    }

    private async getPredictiveSuggestions(context: SuggestionContext): Promise<AISuggestion[]> {
        // Get suggestions for similar contexts from cache
        const similarContexts = this.findSimilarContexts(context);
        const predictiveSuggestions: AISuggestion[] = [];

        await Promise.all(
            similarContexts.map(async (similarContext) => {
                const cacheKey = this.generateCacheKey(similarContext, this.DEFAULT_OPTIONS);
                const cached = await this.suggestionCache.get<AISuggestion[]>(cacheKey);
                if (cached) {
                    predictiveSuggestions.push(...cached);
                }
            })
        );

        return predictiveSuggestions;
    }

    private findSimilarContexts(context: SuggestionContext): SuggestionContext[] {
        // Implement similarity detection logic
        // For now, return empty array
        return [];
    }

    private mergeSuggestions(
        primary: AISuggestion[],
        predictive: AISuggestion[],
        maxSuggestions: number
    ): AISuggestion[] {
        const merged = [...primary];
        const seenIds = new Set(primary.map(s => s.id));

        // Add predictive suggestions that don't overlap
        for (const suggestion of predictive) {
            if (!seenIds.has(suggestion.id)) {
                merged.push({
                    ...suggestion,
                    confidence: suggestion.confidence * 0.9 // Slightly lower confidence for predictive
                });
                seenIds.add(suggestion.id);
            }
        }

        // Sort by confidence and limit
        return merged
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, maxSuggestions);
    }

    private async generateSuggestions(
        analysis: Map<string, any>,
        context: SuggestionContext,
        options: RequiredSuggestionOptions
    ): Promise<AISuggestion[]> {
        const suggestionPromises: Promise<AISuggestion[]>[] = [];

        // Generate suggestions in parallel
        if (options.focusAreas.includes('belief')) {
            suggestionPromises.push(Promise.resolve(this.generateBeliefSuggestions(analysis, context)));
        }
        if (options.focusAreas.includes('value')) {
            suggestionPromises.push(Promise.resolve(this.generateValueSuggestions(analysis, context)));
        }
        if (options.focusAreas.includes('conflict')) {
            suggestionPromises.push(Promise.resolve(this.generateConflictSuggestions(analysis, context)));
        }
        if (options.focusAreas.includes('relationship')) {
            suggestionPromises.push(Promise.resolve(this.generateRelationshipSuggestions(analysis, context)));
        }

        // Wait for all suggestions
        const suggestionGroups = await Promise.all(suggestionPromises);
        const allSuggestions = suggestionGroups.flat();

        // Filter by confidence and sort
        return allSuggestions
            .filter(s => s.confidence >= options.minConfidence)
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, options.maxSuggestions);
    }

    private generateBeliefSuggestions(
        analysis: Map<string, any>,
        context: SuggestionContext
    ): AISuggestion[] {
        const suggestions: AISuggestion[] = [];
        const themeAnalysis = analysis.get('themes') as LocalThemeAnalysis;
        const contextInfo = analysis.get('context');

        // Generate suggestions based on dominant themes and genre
        for (const theme of themeAnalysis.themes) {
            if (theme.strength > this.THEME_CONFIDENCE_THRESHOLD) {
                const relatedThemes = theme.relatedThemes.slice(0, 2);
                const themeContext = theme.context[0] || '';
                
                // Generate genre-appropriate suggestion
                const suggestion = this.generateGenreSpecificSuggestion(
                    theme,
                    relatedThemes,
                    themeContext,
                    contextInfo.genre
                );

                suggestions.push({
                    id: `belief-${theme.name}-${Date.now()}`,
                    type: 'belief',
                    content: suggestion.content,
                    confidence: theme.strength * (1 + Math.abs(theme.sentiment)),
                    explanation: suggestion.explanation,
                    relatedText: {
                        start: context.cursorPosition,
                        end: context.cursorPosition + 50,
                        content: themeContext.slice(0, 50)
                    }
                });
            }
        }

        return suggestions;
    }

    private generateGenreSpecificSuggestion(
        theme: LocalTheme,
        relatedThemes: string[],
        context: string,
        genre?: string
    ): GenreSuggestion {
        const genreSuggestions: GenreSuggestions = {
            fantasy: {
                content: `Consider how the magical elements of your world affect the theme of "${theme.name}" and its connection to ${relatedThemes.join(' and ')}.`,
                explanation: `Fantasy stories often explore themes through magical metaphors and world-building.`
            },
            romance: {
                content: `Explore how the relationship dynamics illuminate the theme of "${theme.name}" and its emotional connection to ${relatedThemes.join(' and ')}.`,
                explanation: `Romance narratives often reveal themes through relationship development and emotional growth.`
            },
            thriller: {
                content: `Consider how the tension surrounding "${theme.name}" intensifies through its connection with ${relatedThemes.join(' and ')}.`,
                explanation: `Thrillers often develop themes through escalating tension and conflict.`
            },
            default: {
                content: `Consider exploring how the theme of "${theme.name}" affects the character's beliefs about ${relatedThemes[0] || 'their world'}.`,
                explanation: `Strong presence of the "${theme.name}" theme suggests potential for belief development.`
            }
        };

        return genreSuggestions[genre as keyof GenreSuggestions] || genreSuggestions.default;
    }

    private generateValueSuggestions(
        analysis: Map<string, any>,
        context: SuggestionContext
    ): AISuggestion[] {
        const suggestions: AISuggestion[] = [];
        const emotions = analysis.get('emotions');

        // Suggest value conflicts based on emotional intensity
        emotions.dominantEmotions.forEach((emotion: Emotion) => {
            if (emotion.intensity > 0.7) {
                suggestions.push({
                    id: `value-${emotion.emotion}-${Date.now()}`,
                    type: 'value',
                    content: `The strong ${emotion.emotion} suggests a potential value conflict. Consider exploring what values are being challenged.`,
                    confidence: emotion.intensity,
                    explanation: `High emotional intensity often indicates underlying value conflicts.`,
                    relatedText: {
                        start: context.cursorPosition - 25,
                        end: context.cursorPosition + 25,
                        content: context.currentText.slice(
                            Math.max(0, context.cursorPosition - 25),
                            context.cursorPosition + 25
                        )
                    }
                });
            }
        });

        return suggestions;
    }

    private generateConflictSuggestions(
        analysis: Map<string, any>,
        context: SuggestionContext
    ): AISuggestion[] {
        const suggestions: AISuggestion[] = [];
        const scene = analysis.get('scene');

        // Suggest conflict development based on scene tension
        scene.scenes.forEach((scene: AnalyzedScene) => {
            if (scene.tensionPoints.length > 0) {
                const highestTension = Math.max(...scene.tensionPoints.map((p: TensionPoint) => p.level));
                if (highestTension > 0.6) {
                    suggestions.push({
                        id: `conflict-${scene.index}-${Date.now()}`,
                        type: 'conflict',
                        content: `High tension point detected. Consider escalating the conflict through character actions or dialogue.`,
                        confidence: highestTension,
                        explanation: `Scene analysis shows rising tension that could be developed into stronger conflict.`,
                        relatedText: {
                            start: scene.startPosition,
                            end: scene.endPosition,
                            content: context.currentText.slice(
                                scene.startPosition,
                                Math.min(scene.startPosition + 50, scene.endPosition)
                            )
                        }
                    });
                }
            }
        });

        return suggestions;
    }

    private generateRelationshipSuggestions(
        analysis: Map<string, any>,
        context: SuggestionContext
    ): AISuggestion[] {
        const suggestions: AISuggestion[] = [];
        const themeAnalysis = analysis.get('themes') as LocalThemeAnalysis;
        const emotions = analysis.get('emotions');

        // Generate suggestions based on theme connections and emotional context
        for (const connection of themeAnalysis.themeConnections) {
            if (connection.strength > 0.5 && connection.occurrences > 1) {
                const emotionalContext = this.getEmotionalContext(
                    connection.context,
                    emotions
                );

                const suggestion = this.generateRelationshipSuggestion(
                    connection,
                    emotionalContext,
                    context.style
                );

                suggestions.push({
                    id: `relationship-${connection.theme1}-${connection.theme2}-${Date.now()}`,
                    type: 'relationship',
                    content: suggestion.content,
                    confidence: connection.strength * (1 + emotionalContext.intensity),
                    explanation: suggestion.explanation,
                    relatedText: {
                        start: context.cursorPosition,
                        end: context.cursorPosition + 50,
                        content: connection.context.slice(0, 50)
                    }
                });
            }
        }

        return suggestions;
    }

    private getEmotionalContext(context: string, emotions: { dominantEmotions: Emotion[] }): EmotionalContext {
        const relevantEmotions = emotions.dominantEmotions.filter(e =>
            context.includes(e.context)
        );

        if (!relevantEmotions.length) {
            return { emotion: 'neutral', intensity: 0 };
        }

        return relevantEmotions.reduce((strongest, current) =>
            current.intensity > strongest.intensity ? current : strongest
        );
    }

    private generateRelationshipSuggestion(
        connection: LocalThemeConnection,
        emotionalContext: EmotionalContext,
        style?: string
    ): GenreSuggestion {
        const emotionSuggestions: EmotionSuggestions = {
            joy: {
                content: `The positive connection between "${connection.theme1}" and "${connection.theme2}" offers an opportunity for uplifting character development.`,
                explanation: `Positive emotional associations can strengthen theme relationships.`
            },
            sadness: {
                content: `The melancholic interplay between "${connection.theme1}" and "${connection.theme2}" suggests potential for deep emotional exploration.`,
                explanation: `Themes often resonate more deeply through shared emotional weight.`
            },
            conflict: {
                content: `The tension between "${connection.theme1}" and "${connection.theme2}" creates opportunities for character growth through adversity.`,
                explanation: `Conflicting themes can drive character development.`
            },
            default: {
                content: `The connection between "${connection.theme1}" and "${connection.theme2}" suggests potential for deeper relationship exploration.`,
                explanation: `Strong thematic connection indicates underlying relationship dynamics.`
            }
        };

        const suggestion = emotionSuggestions[emotionalContext.emotion as keyof EmotionSuggestions] || emotionSuggestions.default;

        // Adjust suggestion based on writing style
        if (style === 'formal') {
            suggestion.content = suggestion.content.replace(/offers an opportunity/g, 'presents an avenue');
            suggestion.content = suggestion.content.replace(/suggests/g, 'indicates');
        } else if (style === 'casual') {
            suggestion.content = suggestion.content.replace(/suggests potential for/g, 'could lead to');
            suggestion.content = suggestion.content.replace(/indicates/g, 'shows');
        }

        return suggestion;
    }

    private generateCacheKey(context: SuggestionContext, options: RequiredSuggestionOptions): string {
        return JSON.stringify({
            text: context.currentText,
            cursor: context.cursorPosition,
            options
        });
    }

    clearCache(): void {
        this.suggestionCache.clear();
    }

    getLastAnalysis(): Map<string, any> {
        return new Map(this.lastAnalysis);
    }
} 

