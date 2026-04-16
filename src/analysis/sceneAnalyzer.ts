import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import { EmotionDetector } from './emotionDetector';
import type { SceneAnalysis, SceneStructure, TensionPoint, AnalyzedScene, SceneContext } from '../types/analysis';

interface SceneMarker {
    type: 'start' | 'end';
    position: number;
    confidence: number;
}

interface TensionMarker {
    position: number;
    level: number;
    cause: string;
    context: string;
}

interface AnalyzedScene {
    index: number;
    content: string;
    startPosition: number;
    endPosition: number;
    wordCount: number;
    tensionPoints: TensionPoint[];
    pacing: number;
    dominantEmotion: string;
    emotionalIntensity: number;
    context: SceneContext;
    dialogueAnalysis: {
        patterns: Array<{
            type: string;
            frequency: number;
            examples: string[];
        }>;
        style: string;
        density: number;
    };
}

export class SceneAnalyzer {
    private emotionDetector: EmotionDetector;
    private scenePatterns: RegExp[];
    private tensionPatterns: RegExp[];
    private readonly locationPatterns: RegExp[];
    private readonly timePatterns: RegExp[];
    private readonly characterPatterns: RegExp[];
    private dialoguePatterns: RegExp[] = [
        /["'].*?["']/g,  // Basic quotes
        /(?:said|asked|replied|whispered|shouted|called|muttered|exclaimed)/i,  // Speech verbs
        /(?:conversation|dialogue|discussion|argument|debate)/i,  // Dialogue indicators
        /(?:\?|\!)\s*["']/,  // Question or exclamation in dialogue
        /["']\s*(?:,|\.)?\s*(?:he|she|they|I|we|you)/i  // Attribution after dialogue
    ];

    private dialogueStyles = new Map<string, RegExp[]>([
        ['formal', [
            /(?:indeed|certainly|perhaps|nevertheless|furthermore)/i,
            /(?:shall|ought|must|may I|would you)/i,
            /(?:sir|madam|mister|miss|doctor|professor)/i
        ]],
        ['casual', [
            /(?:yeah|nah|hey|okay|cool|sure)/i,
            /(?:gonna|wanna|gotta|dunno)/i,
            /(?:dude|mate|pal|buddy|guys)/i
        ]],
        ['emotional', [
            /(?:!{2,}|\?{2,})/,
            /(?:oh|ah|wow|god|please|no|yes)/i,
            /(?:love|hate|feel|believe|think|know)/i
        ]]
    ]);

    constructor() {
        this.emotionDetector = new EmotionDetector();
        
        // Enhanced patterns for scene transitions
        this.scenePatterns = [
            /\n\s*[\*\-]{3,}\s*\n/,  // Scene breaks
            /\n\s*(?:Later|Meanwhile|After|Before|That|The next|The following)/i,  // Time transitions
            /\n\s*(?:At|In|Inside|Outside|Near|Behind|Above|Below)/i,  // Location transitions
            /\n\s*(?:Chapter|Scene|Part)\s*\d+/i,  // Explicit scene markers
            /\n\s*(?:Dawn|Dusk|Morning|Afternoon|Evening|Night)/i,  // Time of day
            /\n\s*(?:Days|Weeks|Months|Years)(?:\s+later|\s+earlier|\s+before|\s+after)/i,  // Time spans
            /\n\s*(?:Suddenly|Abruptly|Just then|At that moment)/i  // Dramatic transitions
        ];

        // Enhanced patterns for location detection
        this.locationPatterns = [
            /(?:in|at|near|inside|outside)\s+(?:the\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/,
            /(?:to|from|towards|away from)\s+(?:the\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/,
            /(?:entered|left|approached|departed)\s+(?:the\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/
        ];

        // Enhanced patterns for time detection
        this.timePatterns = [
            /(?:in|during|before|after)\s+(?:the\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/,
            /(?:early|late|mid)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/,
            /(?:dawn|dusk|morning|afternoon|evening|night)/i
        ];

        // Enhanced patterns for character detection
        this.characterPatterns = [
            /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g,  // Proper names
            /(?:he|she|they|his|her|their)\s+([a-z]+)/i,  // Pronouns with actions
            /(?:the|a|an)\s+([a-z]+(?:\s+[a-z]+)*)/i  // Common nouns with articles
        ];

        // Enhanced patterns indicating tension
        this.tensionPatterns = [
            /(?:suddenly|abruptly|without warning)/i,
            /(?:heart|pulse) (?:raced|pounded|beat rapidly)/i,
            /(?:tension|anxiety|fear|panic) (?:built|grew|increased|mounted)/i,
            /(?:silence|quiet) (?:fell|descended|settled)/i,
            /(?:time|moment) (?:froze|stopped|stood still)/i,
            /(?:sweat|trembling|shaking) (?:broke out|began|started)/i,
            /(?:breath|breathing) (?:caught|quickened|became shallow)/i,
            /(?:muscles|body) (?:tensed|tightened|froze)/i,
            /(?:danger|threat|risk) (?:loomed|approached|grew)/i,
            /(?:atmosphere|air) (?:thickened|grew heavy|became charged)/i
        ];
    }

    analyzeScene(text: string): SceneAnalysis {
        const measurementId = 'scene-analysis';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Find scene boundaries with improved confidence
            const sceneMarkers = this.findSceneMarkers(text);
            const scenes = this.constructScenes(text, sceneMarkers);

            // Analyze each scene with enhanced context
            const analyzedScenes = scenes.map((scene: SceneStructure, index: number): AnalyzedScene => {
                const context = this.analyzeSceneContext(scene.content);
                const tensionPoints = this.analyzeTension(scene.content, context);
                const pacing = this.analyzePacing(scene.content, context);
                const emotions = this.emotionDetector.analyze(scene.content);
                const dialogueAnalysis = this.analyzeDialoguePatterns(scene.content);

                return {
                    index,
                    content: scene.content,
                    startPosition: scene.start,
                    endPosition: scene.end,
                    wordCount: scene.content.split(/\s+/).length,
                    tensionPoints,
                    pacing,
                    dominantEmotion: emotions.dominantEmotions[0]?.emotion || 'neutral',
                    emotionalIntensity: emotions.emotionalIntensity,
                    context,
                    dialogueAnalysis
                };
            });

            const result: SceneAnalysis = {
                sceneCount: analyzedScenes.length,
                scenes: analyzedScenes,
                averageSceneLength: this.calculateAverageSceneLength(analyzedScenes),
                pacingVariability: this.calculatePacingVariability(analyzedScenes),
                tensionArc: this.constructTensionArc(analyzedScenes),
                emotionalProgression: this.trackEmotionalProgression(analyzedScenes),
                dialogueStatistics: this.calculateDialogueStatistics(analyzedScenes)
            };

            logger.debug('Scene analysis complete', {
                sceneCount: result.sceneCount,
                averageLength: result.averageSceneLength,
                pacingVariability: result.pacingVariability,
                dialogueStats: result.dialogueStatistics
            });

            return result;

        } catch (error) {
            logger.error('Scene analysis error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private constructScenes(text: string, markers: SceneMarker[]): SceneStructure[] {
        const scenes: SceneStructure[] = [];
        let lastPosition = 0;

        markers.forEach((marker, index) => {
            if (index > 0) {
                scenes.push({
                    start: lastPosition,
                    end: marker.position,
                    content: text.slice(lastPosition, marker.position)
                });
            }
            lastPosition = marker.position;
        });

        // Add final scene if needed
        if (lastPosition < text.length) {
            scenes.push({
                start: lastPosition,
                end: text.length,
                content: text.slice(lastPosition)
            });
        }

        return scenes;
    }

    private calculateAverageSceneLength(scenes: AnalyzedScene[]): number {
        if (scenes.length === 0) return 0;
        return scenes.reduce((sum: number, scene: AnalyzedScene) => sum + scene.wordCount, 0) / scenes.length;
    }

    private calculatePacingVariability(scenes: AnalyzedScene[]): number {
        if (scenes.length < 2) return 0;

        const pacingChanges = scenes.slice(1).reduce((changes: number, scene: AnalyzedScene, i: number) => {
            const pacingDiff = Math.abs(scene.pacing - scenes[i].pacing);
            return changes + pacingDiff;
        }, 0);

        return pacingChanges / (scenes.length - 1);
    }

    private constructTensionArc(scenes: AnalyzedScene[]): TensionPoint[] {
        return scenes.reduce((arc: TensionPoint[], scene: AnalyzedScene) => {
            const sceneTension = scene.tensionPoints.map((point: TensionPoint) => ({
                ...point,
                position: point.position + scene.startPosition
            }));
            return [...arc, ...sceneTension];
        }, []);
    }

    private trackEmotionalProgression(scenes: AnalyzedScene[]): Array<{
        position: number;
        emotion: string;
        intensity: number;
    }> {
        return scenes.map((scene: AnalyzedScene) => ({
            position: scene.startPosition,
            emotion: scene.dominantEmotion,
            intensity: scene.emotionalIntensity
        }));
    }

    private findSceneMarkers(text: string): SceneMarker[] {
        const markers: SceneMarker[] = [];

        // Find explicit scene breaks
        this.scenePatterns.forEach(pattern => {
            let match;
            while ((match = pattern.exec(text)) !== null) {
                const confidence = this.calculateMarkerConfidence(match[0], text);
                markers.push({
                    type: 'start',
                    position: match.index,
                    confidence
                });
            }
        });

        // Sort markers by position and merge close ones
        return this.mergeCloseMarkers(markers.sort((a, b) => a.position - b.position));
    }

    private calculateMarkerConfidence(marker: string, context: string): number {
        let confidence = 0.5; // Base confidence

        // Increase confidence based on marker type
        if (/[\*\-]{3,}/.test(marker)) confidence += 0.3;
        if (/Chapter|Scene|Part/.test(marker)) confidence += 0.4;
        if (/Later|Meanwhile|After|Before/.test(marker)) confidence += 0.2;

        // Analyze surrounding context
        const surroundingText = context.slice(
            Math.max(0, marker.indexOf(marker) - 50),
            Math.min(context.length, marker.indexOf(marker) + marker.length + 50)
        );

        // Check for supporting evidence
        if (this.locationPatterns.some(p => p.test(surroundingText))) confidence += 0.1;
        if (this.timePatterns.some(p => p.test(surroundingText))) confidence += 0.1;
        if (this.characterPatterns.some(p => p.test(surroundingText))) confidence += 0.1;

        return Math.min(1, confidence);
    }

    private mergeCloseMarkers(markers: SceneMarker[]): SceneMarker[] {
        const merged: SceneMarker[] = [];
        const minDistance = 100; // Minimum characters between scenes

        for (let i = 0; i < markers.length; i++) {
            const current = markers[i];
            const next = markers[i + 1];

            if (!next || next.position - current.position > minDistance) {
                merged.push(current);
            } else {
                // Merge markers and use higher confidence
                merged.push({
                    type: 'start',
                    position: Math.min(current.position, next.position),
                    confidence: Math.max(current.confidence, next.confidence)
                });
                i++; // Skip next marker
            }
        }

        return merged;
    }

    private analyzeSceneContext(content: string): SceneContext {
        const characters = this.extractCharacters(content);
        const location = this.extractLocation(content);
        const timeframe = this.extractTimeframe(content);
        const emotionalTone = this.analyzeEmotionalTone(content);

        return {
            characters,
            location,
            timeframe,
            emotionalTone
        };
    }

    private extractCharacters(content: string): string[] {
        const characters = new Set<string>();

        this.characterPatterns.forEach(pattern => {
            const matches = content.match(pattern) || [];
            matches.forEach(match => {
                if (match.length > 1) { // Filter out single-letter matches
                    characters.add(match.trim());
                }
            });
        });

        return Array.from(characters);
    }

    private extractLocation(content: string): string {
        for (const pattern of this.locationPatterns) {
            const match = pattern.exec(content);
            if (match && match[1]) {
                return match[1].trim();
            }
        }
        return 'unknown';
    }

    private extractTimeframe(content: string): string {
        for (const pattern of this.timePatterns) {
            const match = pattern.exec(content);
            if (match && match[1]) {
                return match[1].trim();
            }
        }
        return 'unknown';
    }

    private analyzeEmotionalTone(content: string): string {
        const emotions = this.emotionDetector.analyze(content);
        return emotions.dominantEmotions[0]?.emotion || 'neutral';
    }

    private analyzeTension(content: string, context: SceneContext): TensionPoint[] {
        const tensionPoints: TensionPoint[] = [];

        this.tensionPatterns.forEach(pattern => {
            let match;
            while ((match = pattern.exec(content)) !== null) {
                const surroundingText = this.extractContext(content, match.index, 100);
                const tensionLevel = this.calculateTensionLevel(surroundingText);

                if (tensionLevel > 0.3) { // Minimum tension threshold
                    tensionPoints.push({
                        position: match.index,
                        level: tensionLevel,
                        cause: this.identifyTensionCause(surroundingText, context),
                        context: surroundingText
                    });
                }
            }
        });

        return this.consolidateTensionPoints(tensionPoints);
    }

    private extractContext(text: string, position: number, size: number): string {
        const start = Math.max(0, position - size / 2);
        const end = Math.min(text.length, position + size / 2);
        return text.slice(start, end).trim();
    }

    private identifyTensionCause(context: string, sceneContext: SceneContext): string {
        const emotions = this.emotionDetector.analyze(context);
        const dominantEmotion = emotions.dominantEmotions[0]?.emotion;

        if (dominantEmotion === 'fear') {
            return 'threat or danger';
        } else if (dominantEmotion === 'anger') {
            return 'conflict or confrontation';
        } else if (dominantEmotion === 'sadness') {
            return 'loss or disappointment';
        }

        return 'dramatic situation';
    }

    private consolidateTensionPoints(points: TensionPoint[]): TensionPoint[] {
        const consolidated: TensionPoint[] = [];
        const minDistance = 50; // Minimum characters between tension points

        for (let i = 0; i < points.length; i++) {
            const current = points[i];
            const next = points[i + 1];

            if (!next || next.position - current.position > minDistance) {
                consolidated.push(current);
            } else {
                // Merge points and use higher tension level
                consolidated.push({
                    position: Math.min(current.position, next.position),
                    level: Math.max(current.level, next.level),
                    cause: current.cause,
                    context: current.context
                });
                i++; // Skip next point
            }
        }

        return consolidated;
    }

    private analyzePacing(content: string, context: SceneContext): number {
        // Enhanced pacing analysis with weighted factors
        const dialogueDensity = this.calculateDialogueDensity(content);
        const actionDensity = this.calculateActionDensity(content);
        const tensionPoints = this.analyzeTension(content, context);
        const emotions = this.emotionDetector.analyze(content);
        const sentenceLength = this.calculateAverageSentenceLength(content);
        const paragraphDensity = this.calculateParagraphDensity(content);

        // Calculate weighted pacing score with more factors
        return (
            dialogueDensity * 0.25 +
            actionDensity * 0.25 +
            (tensionPoints.reduce((sum, p) => sum + p.level, 0) / tensionPoints.length || 0) * 0.2 +
            emotions.emotionalIntensity * 0.15 +
            (1 - Math.min(sentenceLength / 50, 1)) * 0.1 + // Shorter sentences = faster pace
            paragraphDensity * 0.05
        );
    }

    private calculateDialogueDensity(content: string): number {
        const dialogueMatches = content.match(/["'].*?["']/g) || [];
        return Math.min(1, dialogueMatches.length / (content.length / 100));
    }

    private calculateActionDensity(content: string): number {
        const actionWords = /(?:run|jump|fight|grab|throw|rush|dash|leap|sprint|dodge)/gi;
        const matches = content.match(actionWords) || [];
        return Math.min(1, matches.length / (content.length / 100));
    }

    private calculateTensionLevel(context: string): number {
        // Analyze tension based on:
        // 1. Emotional intensity
        // 2. Negative emotions
        // 3. Action words
        // 4. Punctuation (!?)
        // 5. Physical responses
        // 6. Environmental cues

        const emotions = this.emotionDetector.analyze(context);
        const emotionalIntensity = emotions.emotionalIntensity;
        
        const negativeEmotions = emotions.dominantEmotions.filter(e => 
            ['fear', 'anger', 'sadness'].includes(e.emotion)
        );

        const exclamationCount = (context.match(/!/g) || []).length;
        const questionCount = (context.match(/\?/g) || []).length;

        const physicalResponses = (context.match(
            /(?:heart|sweat|trembling|breath|muscles)/gi
        ) || []).length;

        const environmentalCues = (context.match(
            /(?:darkness|shadow|storm|thunder|silence)/gi
        ) || []).length;

        const tensionScore = (
            emotionalIntensity * 0.3 +
            (negativeEmotions.length / 3) * 0.2 +
            (Math.min(1, (exclamationCount + questionCount) / 5)) * 0.2 +
            (Math.min(1, physicalResponses / 3)) * 0.15 +
            (Math.min(1, environmentalCues / 3)) * 0.15
        );

        return Math.min(1, Math.max(0, tensionScore));
    }

    private analyzeDialoguePatterns(content: string): {
        patterns: Array<{
            type: string;
            frequency: number;
            examples: string[];
        }>;
        style: string;
        density: number;
    } {
        const dialogueMatches = content.match(this.dialoguePatterns[0]) || [];
        const density = this.calculateDialogueDensity(content);

        // Analyze dialogue style
        const styleScores = new Map<string, number>();
        this.dialogueStyles.forEach((patterns, style) => {
            const score = patterns.reduce((sum, pattern) => {
                const matches = content.match(pattern) || [];
                return sum + matches.length;
            }, 0);
            styleScores.set(style, score);
        });

        // Determine dominant style
        const dominantStyle = Array.from(styleScores.entries())
            .sort((a, b) => b[1] - a[1])[0][0];

        // Analyze patterns
        const patterns = dialogueMatches.reduce((acc, dialogue) => {
            const type = this.classifyDialogueType(dialogue);
            const existing = acc.find(p => p.type === type);
            if (existing) {
                existing.frequency++;
                if (existing.examples.length < 3) {
                    existing.examples.push(dialogue);
                }
            } else {
                acc.push({
                    type,
                    frequency: 1,
                    examples: [dialogue]
                });
            }
            return acc;
        }, [] as Array<{
            type: string;
            frequency: number;
            examples: string[];
        }>);

        return {
            patterns,
            style: dominantStyle,
            density
        };
    }

    private classifyDialogueType(dialogue: string): string {
        if (dialogue.match(/\?$/)) return 'question';
        if (dialogue.match(/!$/)) return 'exclamation';
        if (dialogue.length < 10) return 'short';
        if (dialogue.length > 50) return 'long';
        return 'statement';
    }

    private calculateAverageSentenceLength(content: string): number {
        const sentences = content.split(/[.!?]+/);
        return sentences.reduce((sum, sentence) => 
            sum + sentence.trim().split(/\s+/).length, 0
        ) / sentences.length;
    }

    private calculateParagraphDensity(content: string): number {
        const paragraphs = content.split(/\n\s*\n/);
        return paragraphs.length / (content.length / 500); // Normalized to per 500 characters
    }

    private calculateDialogueStatistics(scenes: AnalyzedScene[]): {
        averageDensity: number;
        dominantStyle: string;
        patternDistribution: Array<{
            type: string;
            frequency: number;
        }>;
    } {
        const totalDensity = scenes.reduce((sum, scene) => sum + scene.dialogueAnalysis.density, 0);
        const styleCount = new Map<string, number>();
        const patternCount = new Map<string, number>();

        scenes.forEach(scene => {
            // Count styles
            styleCount.set(
                scene.dialogueAnalysis.style,
                (styleCount.get(scene.dialogueAnalysis.style) || 0) + 1
            );

            // Count patterns
            scene.dialogueAnalysis.patterns.forEach(pattern => {
                patternCount.set(
                    pattern.type,
                    (patternCount.get(pattern.type) || 0) + pattern.frequency
                );
            });
        });

        const dominantStyle = Array.from(styleCount.entries())
            .sort((a, b) => b[1] - a[1])[0][0];

        const patternDistribution = Array.from(patternCount.entries())
            .map(([type, frequency]) => ({ type, frequency }))
            .sort((a, b) => b.frequency - a.frequency);

        return {
            averageDensity: totalDensity / scenes.length,
            dominantStyle,
            patternDistribution
        };
    }
} 