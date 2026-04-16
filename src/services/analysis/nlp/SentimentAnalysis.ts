import { TextContext } from '@/services/analysis/nlp/core/TextContext';

export interface EmotionMap {
  joy: number;
  sadness: number;
  anger: number;
  fear: number;
  surprise: number;
  disgust: number;
  trust: number;
  anticipation: number;
}

export interface ToneAnalysis {
  formal: number;
  informal: number;
  serious: number;
  humorous: number;
  objective: number;
  subjective: number;
  confident: number;
  tentative: number;
}

export interface EmotionalArc {
  character: string;
  timeline: EmotionalPoint[];
  dominantEmotions: string[];
  emotionalRange: number;
  volatility: number;
}

export interface EmotionalPoint {
  timestamp: number;
  scene: string;
  emotions: EmotionMap;
  intensity: number;
}

export interface SentimentAnalysis {
  emotions: EmotionMap;
  tone: ToneAnalysis;
  intensity: number;
  context: TextContext;
}

export interface EmotionDetector {
  analyze(text: string): Promise<EmotionMap>;
  detectIntensity(text: string): number;
  findEmotionalTriggers(text: string): string[];
}

export interface ContextTracker {
  applyContext(emotions: EmotionMap, context: TextContext): EmotionMap;
  updateContext(context: TextContext, newText: string): TextContext;
  getRelevantContext(text: string): TextContext;
}

export interface ToneAnalyzer {
  analyze(text: string): Promise<ToneAnalysis>;
  detectFormality(text: string): number;
  detectSubjectivity(text: string): number;
}

export class ContextAwareSentimentAnalyzer {
  private emotionDetector: EmotionDetector;
  private contextTracker: ContextTracker;
  private toneAnalyzer: ToneAnalyzer;

  constructor(
    emotionDetector: EmotionDetector,
    contextTracker: ContextTracker,
    toneAnalyzer: ToneAnalyzer
  ) {
    this.emotionDetector = emotionDetector;
    this.contextTracker = contextTracker;
    this.toneAnalyzer = toneAnalyzer;
  }

  public async analyzeWithContext(
    text: string,
    context: TextContext
  ): Promise<SentimentAnalysis> {
    const baseEmotions = await this.emotionDetector.analyze(text);
    const contextualizedEmotions = this.contextTracker.applyContext(
      baseEmotions,
      context
    );
    const tone = await this.toneAnalyzer.analyze(text);
    const intensity = this.emotionDetector.detectIntensity(text);

    return {
      emotions: contextualizedEmotions,
      tone,
      intensity,
      context,
    };
  }

  public async trackEmotionalArc(
    characterName: string,
    scenes: { text: string; context: TextContext }[]
  ): Promise<EmotionalArc> {
    const timeline: EmotionalPoint[] = [];
    const allEmotions: EmotionMap[] = [];

    // Analyze each scene
    for (const [index, scene] of scenes.entries()) {
      const analysis = await this.analyzeWithContext(scene.text, scene.context);
      timeline.push({
        timestamp: index,
        scene: `Scene ${index + 1}`,
        emotions: analysis.emotions,
        intensity: analysis.intensity,
      });
      allEmotions.push(analysis.emotions);
    }

    // Calculate dominant emotions
    const dominantEmotions = this.calculateDominantEmotions(allEmotions);
    const emotionalRange = this.calculateEmotionalRange(allEmotions);
    const volatility = this.calculateVolatility(timeline);

    return {
      character: characterName,
      timeline,
      dominantEmotions,
      emotionalRange,
      volatility,
    };
  }

  private calculateDominantEmotions(emotions: EmotionMap[]): string[] {
    const aggregateEmotions = emotions.reduce((acc, curr) => {
      Object.entries(curr).forEach(([emotion, value]) => {
        acc[emotion] = (acc[emotion] || 0) + value;
      });
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(aggregateEmotions)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([emotion]) => emotion);
  }

  private calculateEmotionalRange(emotions: EmotionMap[]): number {
    const allValues = emotions.flatMap(emotion => Object.values(emotion));
    return Math.max(...allValues) - Math.min(...allValues);
  }

  private calculateVolatility(timeline: EmotionalPoint[]): number {
    if (timeline.length < 2) {return 0;}

    let totalChange = 0;
    for (let i = 1; i < timeline.length; i++) {
      const prevEmotions = timeline[i - 1].emotions;
      const currEmotions = timeline[i].emotions;

      const change = Object.keys(currEmotions).reduce((acc, emotion) => {
        const diff = Math.abs(
          currEmotions[emotion as keyof EmotionMap] -
            prevEmotions[emotion as keyof EmotionMap]
        );
        return acc + diff;
      }, 0);

      totalChange += change;
    }

    return totalChange / (timeline.length - 1);
  }
}
