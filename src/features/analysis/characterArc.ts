import { logger } from '@/features/analysis/logging/config';
import { performanceMonitor } from '@/features/analysis/performance/monitor';
import { EmotionDetector } from '@/analysis/engines/dramatica/emotionDetector';
import type { EmotionArc, CharacterEmotion } from '@/features/analysis/types/analysis';

interface CharacterMention {
    name: string;
    context: string;
    position: number;
}

export class CharacterArcAnalyzer {
    private emotionDetector: EmotionDetector;

    constructor() {
        this.emotionDetector = new EmotionDetector();
    }

    analyzeCharacterArc(
        text: string,
        characterName: string,
        contextSize: number = 100
    ): EmotionArc {
        const measurementId = 'character-arc-analysis';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Find all mentions of the character
            const mentions = this.findCharacterMentions(text, characterName);
            
            if (mentions.length === 0) {
                logger.warn('No mentions found for character', { characterName });
                return this.createEmptyArc(characterName);
            }

            // Analyze emotions for each mention
            const emotions = mentions.map(mention => {
                const contextStart = Math.max(0, mention.position - contextSize);
                const contextEnd = Math.min(text.length, mention.position + contextSize);
                const context = text.slice(contextStart, contextEnd);

                const emotionAnalysis = this.emotionDetector.analyze(context);
                
                return {
                    emotion: emotionAnalysis.dominantEmotions[0]?.emotion || 'neutral',
                    intensity: emotionAnalysis.dominantEmotions[0]?.intensity || 0,
                    timestamp: mention.position,
                    context: mention.context
                };
            });

            // Calculate emotional variability
            const emotionalVariability = this.calculateEmotionalVariability(emotions);

            // Determine dominant emotion
            const dominantEmotion = this.findDominantEmotion(emotions);

            const arc: EmotionArc = {
                character: characterName,
                emotions,
                dominantEmotion,
                emotionalVariability
            };

            logger.debug('Character arc analysis complete', {
                character: characterName,
                mentionsCount: mentions.length,
                dominantEmotion,
                variability: emotionalVariability
            });

            return arc;

        } catch (error) {
            logger.error('Character arc analysis error', {
                error,
                character: characterName
            });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private findCharacterMentions(
        text: string,
        characterName: string
    ): CharacterMention[] {
        const mentions: CharacterMention[] = [];
        const regex = new RegExp(`\\b${characterName}\\b`, 'gi');
        const contextSize = 50; // Characters before/after the mention

        let match;
        while ((match = regex.exec(text)) !== null) {
            const position = match.index;
            const contextStart = Math.max(0, position - contextSize);
            const contextEnd = Math.min(text.length, position + match[0].length + contextSize);

            mentions.push({
                name: characterName,
                context: text.slice(contextStart, contextEnd),
                position
            });
        }

        return mentions;
    }

    private calculateEmotionalVariability(
        emotions: Array<{
            emotion: string;
            intensity: number;
        }>
    ): number {
        if (emotions.length < 2) {return 0;}

        let changes = 0;
        for (let i = 1; i < emotions.length; i++) {
            if (emotions[i].emotion !== emotions[i - 1].emotion) {
                changes++;
            }
        }

        return changes / (emotions.length - 1);
    }

    private findDominantEmotion(
        emotions: Array<{
            emotion: string;
            intensity: number;
        }>
    ): string {
        if (emotions.length === 0) {return 'neutral';}

        const emotionCounts = new Map<string, {
            count: number;
            totalIntensity: number;
        }>();

        emotions.forEach(({ emotion, intensity }) => {
            const current = emotionCounts.get(emotion) || {
                count: 0,
                totalIntensity: 0
            };

            emotionCounts.set(emotion, {
                count: current.count + 1,
                totalIntensity: current.totalIntensity + intensity
            });
        });

        let dominantEmotion = 'neutral';
        let maxScore = 0;

        emotionCounts.forEach((data, emotion) => {
            const score = data.totalIntensity * (data.count / emotions.length);
            if (score > maxScore) {
                maxScore = score;
                dominantEmotion = emotion;
            }
        });

        return dominantEmotion;
    }

    private createEmptyArc(characterName: string): EmotionArc {
        return {
            character: characterName,
            emotions: [],
            dominantEmotion: 'neutral',
            emotionalVariability: 0
        };
    }

    getCurrentEmotion(arc: EmotionArc): CharacterEmotion['currentEmotion'] {
        const lastEmotion = arc.emotions[arc.emotions.length - 1];
        return lastEmotion ? {
            emotion: lastEmotion.emotion,
            intensity: lastEmotion.intensity,
            context: lastEmotion.context
        } : {
            emotion: 'neutral',
            intensity: 0,
            context: ''
        };
    }
} 

