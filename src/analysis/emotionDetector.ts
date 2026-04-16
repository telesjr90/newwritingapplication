import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import type { EmotionAnalysis, EmotionArc } from '../types/analysis';

interface EmotionPattern {
    emotion: string;
    patterns: RegExp[];
    intensity: number;
    contextModifiers?: RegExp[];
}

interface EmotionContext {
    text: string;
    position: number;
    intensity: number;
    modifiers: string[];
}

export class EmotionDetector {
    private patterns: EmotionPattern[];
    private contextSize: number;
    private minIntensity: number;
    private readonly intensityModifiers = new Map<string, number>([
        ['very', 1.2],
        ['extremely', 1.4],
        ['somewhat', 0.8],
        ['slightly', 0.6],
        ['barely', 0.4]
    ]);

    constructor(options: {
        customPatterns?: EmotionPattern[];
        contextSize?: number;
        minIntensity?: number;
    } = {}) {
        this.patterns = [
            ...this.getDefaultPatterns(),
            ...(options.customPatterns || [])
        ];
        this.contextSize = options.contextSize || 100;
        this.minIntensity = options.minIntensity || 0.3;
    }

    private getDefaultPatterns(): EmotionPattern[] {
        return [
            {
                emotion: 'joy',
                patterns: [
                    /happy|delighted|ecstatic|overjoyed|elated/i,
                    /smile|grin|laugh|chuckle/i,
                    /excitement|thrill|delight/i,
                    /pleased|satisfied|content/i,
                    /jubilant|merry|cheerful/i,
                    /radiant|glowing|beaming/i
                ],
                intensity: 0.8,
                contextModifiers: [
                    /heart|soul|spirit/i,
                    /warmth|light|sunshine/i
                ]
            },
            {
                emotion: 'sadness',
                patterns: [
                    /sad|depressed|miserable|heartbroken|devastated/i,
                    /cry|weep|sob|tears/i,
                    /grief|sorrow|despair/i,
                    /melancholy|gloomy|downcast/i,
                    /hopeless|desolate|despondent/i,
                    /anguish|suffering|pain/i
                ],
                intensity: 0.7,
                contextModifiers: [
                    /deeply|profoundly|overwhelmingly/i,
                    /darkness|shadow|weight/i
                ]
            },
            {
                emotion: 'anger',
                patterns: [
                    /angry|furious|enraged|livid|irate/i,
                    /yell|shout|scream|rage/i,
                    /fury|wrath|temper/i,
                    /seething|boiling|burning/i,
                    /hostile|aggressive|violent/i,
                    /indignant|outraged|incensed/i
                ],
                intensity: 0.9,
                contextModifiers: [
                    /blood|fire|storm/i,
                    /fist|teeth|muscle/i
                ]
            },
            {
                emotion: 'fear',
                patterns: [
                    /afraid|scared|terrified|frightened|panicked/i,
                    /tremble|shiver|quake|cower/i,
                    /terror|horror|dread/i,
                    /anxious|nervous|worried/i,
                    /paralyzed|frozen|petrified/i,
                    /apprehensive|uneasy|disturbed/i
                ],
                intensity: 0.8,
                contextModifiers: [
                    /spine|bone|gut/i,
                    /dark|cold|unknown/i
                ]
            },
            {
                emotion: 'surprise',
                patterns: [
                    /surprised|shocked|astonished|amazed/i,
                    /gasp|jump|startle/i,
                    /unexpected|sudden|abrupt/i,
                    /wonder|awe|marvel/i,
                    /stunned|dumbfounded|speechless/i,
                    /bewildered|confused|perplexed/i
                ],
                intensity: 0.6,
                contextModifiers: [
                    /completely|totally|utterly/i,
                    /mind|thought|belief/i
                ]
            }
        ];
    }

    analyze(text: string): EmotionAnalysis {
        const measurementId = 'emotion-analysis';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const emotions = new Map<string, {
                intensity: number;
                contexts: EmotionContext[];
                count: number;
            }>();

            let minIntensity = Infinity;
            let maxIntensity = -Infinity;
            let totalIntensity = 0;
            let emotionCount = 0;

            // Analyze text for each emotion pattern
            this.patterns.forEach(pattern => {
                pattern.patterns.forEach(regex => {
                    let match;
                    while ((match = regex.exec(text)) !== null) {
                        const position = match.index;
                        const context = this.extractContext(text, position);
                        let intensity = pattern.intensity;

                        // Check for intensity modifiers
                        const modifiers = this.findIntensityModifiers(context);
                        intensity = this.applyIntensityModifiers(intensity, modifiers);

                        // Check for context modifiers
                        if (pattern.contextModifiers) {
                            const contextualIntensity = this.analyzeContextualIntensity(
                                context,
                                pattern.contextModifiers
                            );
                            intensity = (intensity + contextualIntensity) / 2;
                        }

                        const emotionData = emotions.get(pattern.emotion) || {
                            intensity: 0,
                            contexts: [],
                            count: 0
                        };

                        emotionData.contexts.push({
                            text: context,
                            position,
                            intensity,
                            modifiers
                        });
                        emotionData.count++;
                        emotionData.intensity = Math.max(emotionData.intensity, intensity);

                        emotions.set(pattern.emotion, emotionData);

                        minIntensity = Math.min(minIntensity, intensity);
                        maxIntensity = Math.max(maxIntensity, intensity);
                        totalIntensity += intensity;
                        emotionCount++;
                    }
                });
            });

            // Calculate dominant emotions with improved context awareness
            const dominantEmotions = Array.from(emotions.entries())
                .map(([emotion, data]) => {
                    const contexts = data.contexts.sort((a, b) => b.intensity - a.intensity);
                    const averageIntensity = contexts.reduce((sum, ctx) => sum + ctx.intensity, 0) / contexts.length;
                    
                    return {
                        emotion,
                        intensity: averageIntensity,
                        context: contexts[0].text,
                        position: contexts[0].position,
                        modifiers: contexts[0].modifiers
                    };
                })
                .filter(e => e.intensity >= this.minIntensity)
                .sort((a, b) => b.intensity - a.intensity);

            // Calculate emotional patterns with frequency and context
            const patterns = Array.from(emotions.entries())
                .map(([emotion, data]) => ({
                    emotion,
                    frequency: data.count,
                    contexts: data.contexts.map(ctx => ctx.text),
                    averageIntensity: data.contexts.reduce((sum, ctx) => sum + ctx.intensity, 0) / data.contexts.length
                }))
                .sort((a, b) => b.frequency - a.frequency);

            const analysis: EmotionAnalysis = {
                dominantEmotions,
                emotionalRange: {
                    min: minIntensity === Infinity ? 0 : minIntensity,
                    max: maxIntensity === -Infinity ? 0 : maxIntensity,
                    average: emotionCount > 0 ? totalIntensity / emotionCount : 0
                },
                patterns,
                emotionalIntensity: this.calculateOverallIntensity(dominantEmotions)
            };

            logger.debug('Emotion analysis complete', {
                emotionCount: emotions.size,
                dominantEmotion: dominantEmotions[0]?.emotion,
                overallIntensity: analysis.emotionalIntensity
            });

            return analysis;

        } catch (error) {
            logger.error('Emotion analysis error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private extractContext(text: string, position: number): string {
        const start = Math.max(0, position - this.contextSize / 2);
        const end = Math.min(text.length, position + this.contextSize / 2);
        return text.slice(start, end).trim();
    }

    private findIntensityModifiers(context: string): string[] {
        return Array.from(this.intensityModifiers.keys())
            .filter(modifier => new RegExp(`\\b${modifier}\\b`, 'i').test(context));
    }

    private applyIntensityModifiers(baseIntensity: number, modifiers: string[]): number {
        return modifiers.reduce((intensity, modifier) => {
            const multiplier = this.intensityModifiers.get(modifier) || 1;
            return intensity * multiplier;
        }, baseIntensity);
    }

    private analyzeContextualIntensity(context: string, modifiers: RegExp[]): number {
        const matches = modifiers.filter(mod => mod.test(context));
        return matches.length > 0 ? 0.2 * matches.length : 0;
    }

    private calculateOverallIntensity(dominantEmotions: Array<{ emotion: string; intensity: number }>): number {
        if (dominantEmotions.length === 0) return 0;
        
        const weightedSum = dominantEmotions.reduce((sum, emotion, index) => {
            const weight = 1 / (index + 1); // Higher weight for more dominant emotions
            return sum + (emotion.intensity * weight);
        }, 0);

        const totalWeight = dominantEmotions.reduce((sum, _, index) => sum + (1 / (index + 1)), 0);
        
        return weightedSum / totalWeight;
    }

    addPattern(pattern: EmotionPattern): void {
        this.patterns.push(pattern);
    }

    getPatterns(): EmotionPattern[] {
        return [...this.patterns];
    }

    trackEmotionalArc(text: string, windowSize: number = 1000): EmotionArc[] {
        const arcs: EmotionArc[] = [];
        let position = 0;

        while (position < text.length) {
            const chunk = text.slice(position, position + windowSize);
            const analysis = this.analyze(chunk);

            if (analysis.dominantEmotions.length > 0) {
                const dominant = analysis.dominantEmotions[0];
                arcs.push({
                    emotion: dominant.emotion,
                    intensity: dominant.intensity,
                    startPosition: position,
                    endPosition: position + chunk.length,
                    context: dominant.context,
                    modifiers: dominant.modifiers || []
                });
            }

            position += windowSize / 2; // Use overlapping windows for smoother transitions
        }

        return this.smoothEmotionalArcs(arcs);
    }

    private smoothEmotionalArcs(arcs: EmotionArc[]): EmotionArc[] {
        if (arcs.length <= 2) return arcs;

        return arcs.map((arc, index) => {
            if (index === 0 || index === arcs.length - 1) return arc;

            const prev = arcs[index - 1];
            const next = arcs[index + 1];

            // Smooth intensity using weighted average
            const smoothedIntensity = (
                prev.intensity * 0.25 +
                arc.intensity * 0.5 +
                next.intensity * 0.25
            );

            return {
                ...arc,
                intensity: smoothedIntensity
            };
        });
    }
} 