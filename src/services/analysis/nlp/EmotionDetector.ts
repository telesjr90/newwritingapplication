import { EmotionDetector, EmotionMap } from '@/services/analysis/nlp/SentimentAnalysis';

interface EmotionPattern {
  emotion: keyof EmotionMap;
  patterns: RegExp[];
  weight: number;
}

export class NLPEmotionDetector implements EmotionDetector {
  private readonly emotionPatterns: EmotionPattern[] = [
    {
      emotion: 'joy',
      patterns: [
        /happy|delighted|excited|thrilled|elated|joyful|cheerful|content/i,
        /laugh|smile|grin|celebrate|rejoice|triumph/i,
        /wonderful|fantastic|amazing|excellent|perfect|great/i,
      ],
      weight: 1.0,
    },
    {
      emotion: 'sadness',
      patterns: [
        /sad|depressed|miserable|unhappy|gloomy|melancholy|heartbroken/i,
        /cry|weep|mourn|grieve|lament|despair|suffer/i,
        /terrible|awful|horrible|dreadful|tragic|devastating/i,
      ],
      weight: 1.0,
    },
    {
      emotion: 'anger',
      patterns: [
        /angry|furious|enraged|irate|mad|outraged|livid/i,
        /yell|scream|shout|rage|fume|seethe|explode/i,
        /hate|despise|loathe|detest|resent|abhor/i,
      ],
      weight: 1.2,
    },
    {
      emotion: 'fear',
      patterns: [
        /afraid|scared|terrified|frightened|fearful|panicked|anxious/i,
        /tremble|shiver|quiver|cower|flinch|recoil|freeze/i,
        /horror|terror|dread|panic|alarm|shock/i,
      ],
      weight: 1.1,
    },
    {
      emotion: 'surprise',
      patterns: [
        /surprised|amazed|astonished|stunned|shocked|startled/i,
        /gasp|jump|stare|blink|gawk|wonder/i,
        /unexpected|sudden|abrupt|unforeseen|unanticipated/i,
      ],
      weight: 0.9,
    },
    {
      emotion: 'disgust',
      patterns: [
        /disgusted|repulsed|revolted|nauseated|sickened|appalled/i,
        /recoil|retch|grimace|wince|cringe|shudder/i,
        /gross|nasty|vile|repugnant|offensive|foul/i,
      ],
      weight: 1.1,
    },
    {
      emotion: 'trust',
      patterns: [
        /trust|believe|rely|depend|confide|faith|loyal/i,
        /honest|sincere|genuine|authentic|reliable|trustworthy/i,
        /support|protect|defend|guard|shield|secure/i,
      ],
      weight: 0.8,
    },
    {
      emotion: 'anticipation',
      patterns: [
        /anticipate|expect|await|hope|prepare|plan|ready/i,
        /eager|keen|anxious|impatient|excited|enthusiastic/i,
        /future|upcoming|soon|about|to|next|coming/i,
      ],
      weight: 0.8,
    },
  ];

  private readonly intensifiers = [
    /very|extremely|incredibly|absolutely|completely|totally/i,
    /utterly|thoroughly|entirely|deeply|intensely|profoundly/i,
    /!{2,}|\?{2,}|[A-Z]{3,}/,
  ];

  public async analyze(text: string): Promise<EmotionMap> {
    const emotions: EmotionMap = {
      joy: 0,
      sadness: 0,
      anger: 0,
      fear: 0,
      surprise: 0,
      disgust: 0,
      trust: 0,
      anticipation: 0,
    };

    // Split text into sentences for more accurate analysis
    const sentences = text.split(/[.!?]+/);

    for (const sentence of sentences) {
      const sentenceIntensity = this.calculateIntensityMultiplier(sentence);

      for (const pattern of this.emotionPatterns) {
        const matchStrength = pattern.patterns.reduce((strength, regex) => {
          const matches = sentence.match(regex);
          return strength + (matches ? matches.length : 0);
        }, 0);

        if (matchStrength > 0) {
          emotions[pattern.emotion] +=
            matchStrength * pattern.weight * sentenceIntensity;
        }
      }
    }

    // Normalize values to be between 0 and 1
    const maxValue = Math.max(...Object.values(emotions));
    if (maxValue > 0) {
      for (const emotion of Object.keys(emotions) as (keyof EmotionMap)[]) {
        emotions[emotion] = emotions[emotion] / maxValue;
      }
    }

    return emotions;
  }

  public detectIntensity(text: string): number {
    return this.calculateIntensityMultiplier(text);
  }

  public findEmotionalTriggers(text: string): string[] {
    const triggers: string[] = [];
    const sentences = text.split(/[.!?]+/);

    for (const sentence of sentences) {
      for (const pattern of this.emotionPatterns) {
        for (const regex of pattern.patterns) {
          const matches = sentence.match(regex);
          if (matches) {
            triggers.push(...matches);
          }
        }
      }
    }

    // Remove duplicates and return unique triggers
    return [...new Set(triggers)];
  }

  private calculateIntensityMultiplier(text: string): number {
    let intensity = 1.0;

    // Check for intensifiers
    for (const intensifier of this.intensifiers) {
      const matches = text.match(intensifier);
      if (matches) {
        intensity += 0.2 * matches.length;
      }
    }

    // Check for exclamation marks
    const exclamations = text.match(/!/g);
    if (exclamations) {
      intensity += 0.1 * exclamations.length;
    }

    // Check for all caps words
    const capsWords = text.match(/\b[A-Z]{2,}\b/g);
    if (capsWords) {
      intensity += 0.15 * capsWords.length;
    }

    // Check for repetition of punctuation
    const repeatedPunctuation = text.match(/([!?.])\1+/g);
    if (repeatedPunctuation) {
      intensity += 0.1 * repeatedPunctuation.length;
    }

    return Math.min(intensity, 2.0); // Cap at 2.0
  }
}
