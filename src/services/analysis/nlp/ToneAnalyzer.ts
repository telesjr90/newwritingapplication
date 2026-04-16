import { ToneAnalysis, ToneAnalyzer } from '@/services/analysis/nlp/SentimentAnalysis';

interface TonePattern {
  aspect: keyof ToneAnalysis;
  patterns: RegExp[];
  weight: number;
}

export class NLPToneAnalyzer implements ToneAnalyzer {
  private readonly tonePatterns: TonePattern[] = [
    {
      aspect: 'formal',
      patterns: [
        /therefore|furthermore|consequently|hence|thus|accordingly/i,
        /moreover|nevertheless|notwithstanding|subsequently/i,
        /shall|ought|whom|whereby|herein|therein|hereby/i,
      ],
      weight: 1.0,
    },
    {
      aspect: 'informal',
      patterns: [
        /gonna|wanna|gotta|kinda|sorta|dunno|yeah/i,
        /cool|awesome|super|totally|basically|like/i,
        /stuff|things|okay|ok|alright|whatever/i,
      ],
      weight: 1.0,
    },
    {
      aspect: 'serious',
      patterns: [
        /crucial|critical|essential|imperative|vital|significant/i,
        /grave|severe|serious|important|urgent|pressing/i,
        /analyze|examine|investigate|assess|evaluate/i,
      ],
      weight: 1.1,
    },
    {
      aspect: 'humorous',
      patterns: [
        /funny|hilarious|amusing|comical|laughable|silly/i,
        /joke|pun|humor|wit|banter|jest/i,
        /haha|lol|rofl|lmao|giggle|chuckle/i,
      ],
      weight: 0.9,
    },
    {
      aspect: 'objective',
      patterns: [
        /evidence|data|research|study|analysis|observation/i,
        /fact|statistic|measure|quantify|calculate/i,
        /demonstrate|indicate|show|prove|verify|confirm/i,
      ],
      weight: 1.0,
    },
    {
      aspect: 'subjective',
      patterns: [
        /feel|think|believe|suppose|guess|assume/i,
        /maybe|perhaps|probably|possibly|seemingly/i,
        /opinion|perspective|viewpoint|stance|impression/i,
      ],
      weight: 1.0,
    },
    {
      aspect: 'confident',
      patterns: [
        /certainly|definitely|absolutely|undoubtedly|clearly/i,
        /confident|sure|positive|convinced|certain|assured/i,
        /will|must|always|never|without doubt|guaranteed/i,
      ],
      weight: 1.1,
    },
    {
      aspect: 'tentative',
      patterns: [
        /might|may|could|would|should|can/i,
        /tentative|uncertain|unsure|hesitant|doubtful/i,
        /sometimes|occasionally|perhaps|possibly|maybe/i,
      ],
      weight: 0.9,
    },
  ];

  private readonly formalityIndicators = {
    formal: [
      /[;:]/, // Semicolons and colons
      /\([^)]+\)/, // Parenthetical expressions
      /\b(I|we|you|they)\s+(have|are|will|shall|must)\b/i, // Formal verb constructions
      /\b(whom|whose|whereby|wherein|thereof)\b/i, // Formal pronouns and conjunctions
    ],
    informal: [
      /[!?]{2,}/, // Multiple exclamation or question marks
      /\b(gonna|wanna|gotta)\b/i, // Contractions
      /\b(cool|awesome|great|okay|yeah)\b/i, // Informal words
      /\b(um|uh|er|hmm)\b/i, // Fillers
    ],
  };

  public async analyze(text: string): Promise<ToneAnalysis> {
    const tone: ToneAnalysis = {
      formal: 0,
      informal: 0,
      serious: 0,
      humorous: 0,
      objective: 0,
      subjective: 0,
      confident: 0,
      tentative: 0,
    };

    // Split text into sentences
    const sentences = text.split(/[.!?]+/);

    for (const sentence of sentences) {
      // Calculate formality score separately
      const formalityScore = this.calculateFormality(sentence);
      tone.formal += formalityScore;
      tone.informal += 1 - formalityScore;

      // Analyze other tone aspects
      for (const pattern of this.tonePatterns) {
        if (pattern.aspect === 'formal' || pattern.aspect === 'informal') {
          continue; // Skip as we handled these separately
        }

        const matchStrength = pattern.patterns.reduce((strength, regex) => {
          const matches = sentence.match(regex);
          return strength + (matches ? matches.length : 0);
        }, 0);

        if (matchStrength > 0) {
          tone[pattern.aspect] += matchStrength * pattern.weight;
        }
      }
    }

    // Normalize values to be between 0 and 1
    this.normalizeToneScores(tone);

    return tone;
  }

  public detectFormality(text: string): number {
    return this.calculateFormality(text);
  }

  public detectSubjectivity(text: string): number {
    const analysis = this.analyzeSentence(text);
    return analysis.subjective / (analysis.subjective + analysis.objective);
  }

  private calculateFormality(text: string): number {
    let formalScore = 0;
    let informalScore = 0;

    // Check formal indicators
    for (const pattern of this.formalityIndicators.formal) {
      const matches = text.match(pattern);
      if (matches) {
        formalScore += matches.length;
      }
    }

    // Check informal indicators
    for (const pattern of this.formalityIndicators.informal) {
      const matches = text.match(pattern);
      if (matches) {
        informalScore += matches.length;
      }
    }

    // Calculate ratio (with smoothing to avoid division by zero)
    const total = formalScore + informalScore + 1;
    return formalScore / total;
  }

  private analyzeSentence(sentence: string): Partial<ToneAnalysis> {
    const analysis: Partial<ToneAnalysis> = {};

    for (const pattern of this.tonePatterns) {
      const matchStrength = pattern.patterns.reduce((strength, regex) => {
        const matches = sentence.match(regex);
        return strength + (matches ? matches.length : 0);
      }, 0);

      if (matchStrength > 0) {
        analysis[pattern.aspect] =
          (analysis[pattern.aspect] || 0) + matchStrength * pattern.weight;
      }
    }

    return analysis;
  }

  private normalizeToneScores(tone: ToneAnalysis): void {
    // Find the maximum value for each opposing pair
    const maxFormal = Math.max(tone.formal, tone.informal);
    const maxSeriousness = Math.max(tone.serious, tone.humorous);
    const maxObjectivity = Math.max(tone.objective, tone.subjective);
    const maxConfidence = Math.max(tone.confident, tone.tentative);

    // Normalize each pair to sum to 1
    if (maxFormal > 0) {
      tone.formal /= tone.formal + tone.informal;
      tone.informal = 1 - tone.formal;
    }

    if (maxSeriousness > 0) {
      tone.serious /= tone.serious + tone.humorous;
      tone.humorous = 1 - tone.serious;
    }

    if (maxObjectivity > 0) {
      tone.objective /= tone.objective + tone.subjective;
      tone.subjective = 1 - tone.objective;
    }

    if (maxConfidence > 0) {
      tone.confident /= tone.confident + tone.tentative;
      tone.tentative = 1 - tone.confident;
    }
  }
}
