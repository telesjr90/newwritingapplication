import { StoryMetrics } from '@/features/analysis/components/visualization/StoryMetrics';

export interface TextAnalysis {
  text: string;
  chapter: string;
  type: 'action' | 'dialogue' | 'exposition';
  emotions: {
    name: string;
    score: number;
  }[];
}

export class MetricsProcessor {
  private analysisCache: Map<string, TextAnalysis>;
  private updateCallbacks: Set<(metrics: StoryMetrics) => void>;
  private currentMetrics: StoryMetrics;

  constructor() {
    this.analysisCache = new Map();
    this.updateCallbacks = new Set();
    this.currentMetrics = this.getInitialMetrics();
  }

  private getInitialMetrics(): StoryMetrics {
    return {
      pacing: {
        overall: 0,
        byChapter: [],
        sceneBreakdown: {
          action: 0,
          dialogue: 0,
          exposition: 0,
        },
      },
      complexity: {
        readability: 0,
        sentenceVariety: 0,
        vocabularyRichness: 0,
      },
      emotions: {
        primary: '',
        intensity: 0,
        distribution: {},
      },
    };
  }

  public subscribe(callback: (metrics: StoryMetrics) => void): () => void {
    this.updateCallbacks.add(callback);
    return () => this.updateCallbacks.delete(callback);
  }

  public processTextAnalysis(analysis: TextAnalysis): void {
    this.analysisCache.set(analysis.chapter, analysis);
    this.updateMetrics();
  }

  private updateMetrics(): void {
    const analyses = Array.from(this.analysisCache.values());

    // Update pacing metrics
    const pacing = this.calculatePacingMetrics(analyses);
    const complexity = this.calculateComplexityMetrics(analyses);
    const emotions = this.calculateEmotionMetrics(analyses);

    this.currentMetrics = {
      pacing,
      complexity,
      emotions,
    };

    this.notifySubscribers();
  }

  private calculatePacingMetrics(
    analyses: TextAnalysis[]
  ): StoryMetrics['pacing'] {
    const byChapter = analyses.map(analysis => ({
      chapter: analysis.chapter,
      value: this.calculatePacingScore(analysis),
    }));

    const sceneBreakdown = {
      action: analyses.filter(a => a.type === 'action').length,
      dialogue: analyses.filter(a => a.type === 'dialogue').length,
      exposition: analyses.filter(a => a.type === 'exposition').length,
    };

    const total =
      sceneBreakdown.action +
      sceneBreakdown.dialogue +
      sceneBreakdown.exposition;
    const overall =
      byChapter.reduce((sum, ch) => sum + ch.value, 0) / byChapter.length;

    return {
      overall,
      byChapter,
      sceneBreakdown: {
        action: (sceneBreakdown.action / total) * 100,
        dialogue: (sceneBreakdown.dialogue / total) * 100,
        exposition: (sceneBreakdown.exposition / total) * 100,
      },
    };
  }

  private calculateComplexityMetrics(
    analyses: TextAnalysis[]
  ): StoryMetrics['complexity'] {
    const texts = analyses.map(a => a.text);

    return {
      readability: this.calculateReadabilityScore(texts),
      sentenceVariety: this.calculateSentenceVariety(texts),
      vocabularyRichness: this.calculateVocabularyRichness(texts),
    };
  }

  private calculateEmotionMetrics(
    analyses: TextAnalysis[]
  ): StoryMetrics['emotions'] {
    const emotionScores = new Map<string, number>();

    analyses.forEach(analysis => {
      analysis.emotions.forEach(emotion => {
        const current = emotionScores.get(emotion.name) || 0;
        emotionScores.set(emotion.name, current + emotion.score);
      });
    });

    const distribution = Object.fromEntries(emotionScores.entries());
    const [primary, intensity] = this.findPrimaryEmotion(emotionScores);

    return {
      primary,
      intensity,
      distribution,
    };
  }

  private calculatePacingScore(analysis: TextAnalysis): number {
    // Implement pacing score calculation based on text analysis
    const wordCount = analysis.text.split(/\s+/).length;
    const sentenceCount = analysis.text.split(/[.!?]+/).length;
    return (wordCount / sentenceCount) * (analysis.type === 'action' ? 1.2 : 1);
  }

  private calculateReadabilityScore(texts: string[]): number {
    // Implement readability score calculation (e.g., Flesch-Kincaid)
    return (
      texts.reduce((sum, text) => {
        const words = text.split(/\s+/).length;
        const sentences = text.split(/[.!?]+/).length;
        const syllables = this.countSyllables(text);
        return (
          sum +
          (206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words))
        );
      }, 0) / texts.length
    );
  }

  private calculateSentenceVariety(texts: string[]): number {
    // Implement sentence variety calculation
    const sentenceLengths = texts.flatMap(text =>
      text.split(/[.!?]+/).map(s => s.trim().split(/\s+/).length)
    );
    const mean =
      sentenceLengths.reduce((sum, len) => sum + len, 0) /
      sentenceLengths.length;
    const variance =
      sentenceLengths.reduce((sum, len) => sum + Math.pow(len - mean, 2), 0) /
      sentenceLengths.length;
    return (Math.sqrt(variance) / mean) * 100;
  }

  private calculateVocabularyRichness(texts: string[]): number {
    // Implement vocabulary richness calculation (e.g., type-token ratio)
    const words = texts.flatMap(text => text.toLowerCase().split(/\s+/));
    const uniqueWords = new Set(words);
    return (uniqueWords.size / words.length) * 100;
  }

  private findPrimaryEmotion(
    emotionScores: Map<string, number>
  ): [string, number] {
    let maxScore = 0;
    let primaryEmotion = '';

    emotionScores.forEach((score, emotion) => {
      if (score > maxScore) {
        maxScore = score;
        primaryEmotion = emotion;
      }
    });

    return [primaryEmotion, maxScore];
  }

  private countSyllables(text: string): number {
    // Basic syllable counting implementation
    return text
      .toLowerCase()
      .replace(/[^a-z]/g, '')
      .replace(/[^aeiouy]+/g, ' ')
      .trim()
      .split(/\s+/).length;
  }

  private notifySubscribers(): void {
    this.updateCallbacks.forEach(callback => callback(this.currentMetrics));
  }

  public getCurrentMetrics(): StoryMetrics {
    return { ...this.currentMetrics };
  }

  public clearCache(): void {
    this.analysisCache.clear();
    this.currentMetrics = this.getInitialMetrics();
    this.notifySubscribers();
  }
}
