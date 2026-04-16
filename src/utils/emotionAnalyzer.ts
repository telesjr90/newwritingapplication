import { NLPProcessor } from '@/utils/nlp/processor';

export class EmotionAnalyzer {
  private nlp: NLPProcessor;
  private emotionLexicon: Map<string, string>;
  private emotionPatterns: RegExp[];

  constructor() {
    this.nlp = new NLPProcessor();
    this.emotionLexicon = this.loadEmotionLexicon();
    this.emotionPatterns = this.defineEmotionPatterns();
  }

  private loadEmotionLexicon(): Map<string, string> {
    // Mock emotion lexicon
    return new Map([
      ['happy', 'joy'],
      ['sad', 'sadness'],
      ['angry', 'anger'],
      ['afraid', 'fear'],
      ['surprised', 'surprise'],
      ['disgusted', 'disgust'],
    ]);
  }

  private defineEmotionPatterns(): RegExp[] {
    return [
      /\b(happy|joyful|delighted)\b/i,
      /\b(sad|depressed|unhappy)\b/i,
      /\b(angry|furious|enraged)\b/i,
      /\b(afraid|scared|fearful)\b/i,
      /\b(surprised|shocked|amazed)\b/i,
      /\b(disgusted|repulsed|revolted)\b/i,
    ];
  }

  async analyzeEmotionalState(text: string) {
    const sentimentResult = await this.nlp.analyzeSentiment(text);
    const entitySentiments = await this.nlp.analyzeEntitySentiment(text);
    const emotionMatches = this.findEmotionMatches(text);

    return {
      overallSentiment: sentimentResult.documentSentiment,
      entityEmotions: entitySentiments,
      detectedEmotions: emotionMatches,
      emotionalProfile: this.generateEmotionalProfile(
        sentimentResult,
        emotionMatches
      ),
    };
  }

  private findEmotionMatches(
    text: string
  ): { emotion: string; matches: string[] }[] {
    return this.emotionPatterns
      .map(pattern => {
        const matches = text.match(pattern) || [];
        return {
          emotion:
            this.emotionLexicon.get(matches[0]?.toLowerCase() || '') ||
            'neutral',
          matches: matches.map(m => m.toLowerCase()),
        };
      })
      .filter(result => result.matches.length > 0);
  }

  private generateEmotionalProfile(
    sentimentResult: any,
    emotionMatches: any[]
  ) {
    return {
      dominantEmotion: this.calculateDominantEmotion(emotionMatches),
      intensity: Math.abs(sentimentResult.documentSentiment.score),
      stability: this.calculateEmotionalStability(emotionMatches),
      complexity: emotionMatches.length,
    };
  }

  private calculateDominantEmotion(emotionMatches: any[]): string {
    if (emotionMatches.length === 0) {return 'neutral';}
    return emotionMatches.reduce((prev, current) =>
      current.matches.length > prev.matches.length ? current : prev
    ).emotion;
  }

  private calculateEmotionalStability(emotionMatches: any[]): number {
    if (emotionMatches.length <= 1) {return 1.0;}
    const uniqueEmotions = new Set(emotionMatches.map(m => m.emotion)).size;
    return 1 - uniqueEmotions / emotionMatches.length;
  }
}
