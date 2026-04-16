import { TextContext } from '@/services/analysis/nlp/core/TextContext';
import { ContextTracker, EmotionMap } from '@/services/analysis/nlp/SentimentAnalysis';

interface ContextualPattern {
  trigger: RegExp;
  emotionModifiers: Partial<EmotionMap>;
  weight: number;
}

export class NLPContextTracker implements ContextTracker {
  private readonly contextualPatterns: ContextualPattern[] = [
    // Scene context patterns
    {
      trigger: /funeral|grave|cemetery|mourning/i,
      emotionModifiers: {
        sadness: 1.5,
        joy: 0.5,
      },
      weight: 1.2,
    },
    {
      trigger: /wedding|celebration|party|festival/i,
      emotionModifiers: {
        joy: 1.5,
        sadness: 0.5,
      },
      weight: 1.2,
    },
    {
      trigger: /battle|fight|conflict|war/i,
      emotionModifiers: {
        anger: 1.3,
        fear: 1.2,
      },
      weight: 1.1,
    },
    // Character relationship patterns
    {
      trigger: /lover|spouse|partner|romantic/i,
      emotionModifiers: {
        trust: 1.3,
        joy: 1.2,
      },
      weight: 1.0,
    },
    {
      trigger: /enemy|rival|antagonist|foe/i,
      emotionModifiers: {
        anger: 1.4,
        disgust: 1.2,
        trust: 0.6,
      },
      weight: 1.1,
    },
    // Time context patterns
    {
      trigger: /night|darkness|shadow/i,
      emotionModifiers: {
        fear: 1.2,
        anticipation: 1.1,
      },
      weight: 0.9,
    },
    {
      trigger: /morning|dawn|sunrise/i,
      emotionModifiers: {
        joy: 1.2,
        anticipation: 1.1,
      },
      weight: 0.9,
    },
    // Weather/environment patterns
    {
      trigger: /storm|thunder|lightning|rain/i,
      emotionModifiers: {
        fear: 1.2,
        anticipation: 1.1,
      },
      weight: 0.8,
    },
    {
      trigger: /sunny|bright|clear|peaceful/i,
      emotionModifiers: {
        joy: 1.2,
        trust: 1.1,
      },
      weight: 0.8,
    },
  ];

  public applyContext(emotions: EmotionMap, context: TextContext): EmotionMap {
    const modifiedEmotions = { ...emotions };
    const contextStrength = this.calculateContextStrength(context);

    // Apply scene-based modifiers
    if (context.scene) {
      this.applySceneContext(modifiedEmotions, context.scene, contextStrength);
    }

    // Apply character relationship modifiers
    if (context.characters) {
      this.applyCharacterContext(
        modifiedEmotions,
        context.characters,
        contextStrength
      );
    }

    // Apply temporal context modifiers
    if (context.timeframe) {
      this.applyTimeContext(
        modifiedEmotions,
        context.timeframe,
        contextStrength
      );
    }

    // Normalize values after applying all modifiers
    this.normalizeEmotions(modifiedEmotions);

    return modifiedEmotions;
  }

  public updateContext(context: TextContext, newText: string): TextContext {
    const updatedContext = { ...context };

    // Update scene context based on new text
    const scenePatterns = this.contextualPatterns.filter(pattern =>
      pattern.trigger.test(newText)
    );

    if (scenePatterns.length > 0) {
      updatedContext.scene = {
        ...updatedContext.scene,
        type: this.determineSceneType(scenePatterns),
        intensity: this.calculateSceneIntensity(scenePatterns),
      };
    }

    // Update character context
    const characterMentions = this.extractCharacterMentions(newText);
    if (characterMentions.length > 0) {
      updatedContext.characters = {
        ...updatedContext.characters,
        active: characterMentions,
      };
    }

    // Update temporal context
    const timeReferences = this.extractTimeReferences(newText);
    if (timeReferences) {
      updatedContext.timeframe = {
        ...updatedContext.timeframe,
        ...timeReferences,
      };
    }

    return updatedContext;
  }

  public getRelevantContext(text: string): TextContext {
    return {
      scene: this.extractSceneContext(text),
      characters: this.extractCharacterContext(text),
      timeframe: this.extractTimeContext(text),
      themes: this.extractThemeContext(text),
    };
  }

  private applySceneContext(
    emotions: EmotionMap,
    scene: TextContext['scene'],
    contextStrength: number
  ): void {
    if (!scene) {return;}

    const relevantPatterns = this.contextualPatterns.filter(pattern =>
      pattern.trigger.test(scene.type || '')
    );

    for (const pattern of relevantPatterns) {
      this.applyEmotionModifiers(
        emotions,
        pattern.emotionModifiers,
        pattern.weight * contextStrength
      );
    }
  }

  private applyCharacterContext(
    emotions: EmotionMap,
    characters: TextContext['characters'],
    contextStrength: number
  ): void {
    if (!characters?.active) {return;}

    for (const character of characters.active) {
      const relevantPatterns = this.contextualPatterns.filter(pattern =>
        pattern.trigger.test(character)
      );

      for (const pattern of relevantPatterns) {
        this.applyEmotionModifiers(
          emotions,
          pattern.emotionModifiers,
          pattern.weight * contextStrength * 0.8 // Reduce character context weight slightly
        );
      }
    }
  }

  private applyTimeContext(
    emotions: EmotionMap,
    timeframe: TextContext['timeframe'],
    contextStrength: number
  ): void {
    if (!timeframe?.period) {return;}

    const relevantPatterns = this.contextualPatterns.filter(pattern =>
      pattern.trigger.test(timeframe.period)
    );

    for (const pattern of relevantPatterns) {
      this.applyEmotionModifiers(
        emotions,
        pattern.emotionModifiers,
        pattern.weight * contextStrength * 0.7 // Reduce time context weight more
      );
    }
  }

  private applyEmotionModifiers(
    emotions: EmotionMap,
    modifiers: Partial<EmotionMap>,
    strength: number
  ): void {
    for (const [emotion, modifier] of Object.entries(modifiers)) {
      const emotionKey = emotion as keyof EmotionMap;
      emotions[emotionKey] *= 1 + (modifier - 1) * strength;
    }
  }

  private normalizeEmotions(emotions: EmotionMap): void {
    const maxValue = Math.max(...Object.values(emotions));
    if (maxValue > 1) {
      for (const emotion of Object.keys(emotions) as (keyof EmotionMap)[]) {
        emotions[emotion] /= maxValue;
      }
    }
  }

  private calculateContextStrength(context: TextContext): number {
    let strength = 1.0;

    if (context.scene?.intensity) {
      strength *= 1 + context.scene.intensity * 0.2;
    }

    if (context.characters?.active?.length) {
      strength *= 1 + Math.min(context.characters.active.length * 0.1, 0.3);
    }

    if (context.timeframe?.significance) {
      strength *= 1 + context.timeframe.significance * 0.15;
    }

    return Math.min(strength, 2.0); // Cap at 2.0
  }

  private determineSceneType(patterns: ContextualPattern[]): string {
    // Return the type of the pattern with highest weight
    return patterns.reduce((prev, curr) =>
      curr.weight > prev.weight ? curr : prev
    ).trigger.source;
  }

  private calculateSceneIntensity(patterns: ContextualPattern[]): number {
    return Math.min(
      patterns.reduce((sum, pattern) => sum + pattern.weight, 0) /
        patterns.length,
      1
    );
  }

  private extractCharacterMentions(text: string): string[] {
    // Simple character mention extraction (could be enhanced with NER)
    const names = text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
    return [...new Set(names)];
  }

  private extractTimeReferences(
    text: string
  ): Partial<TextContext['timeframe']> | null {
    const timePatterns = {
      period: /\b(morning|afternoon|evening|night|dawn|dusk)\b/i,
      duration: /\b(\d+)\s+(hour|minute|second)s?\b/i,
      sequence: /\b(before|after|during|while)\b/i,
    };

    const period = text.match(timePatterns.period)?.[1];
    const duration = text.match(timePatterns.duration)?.[0];
    const sequence = text.match(timePatterns.sequence)?.[1];

    if (!period && !duration && !sequence) {return null;}

    return {
      period,
      duration,
      sequence,
      significance: 0.5, // Default significance
    };
  }

  private extractSceneContext(text: string): TextContext['scene'] {
    const scenePatterns = this.contextualPatterns.filter(pattern =>
      pattern.trigger.test(text)
    );

    if (scenePatterns.length === 0) {return null;}

    return {
      type: this.determineSceneType(scenePatterns),
      intensity: this.calculateSceneIntensity(scenePatterns),
    };
  }

  private extractCharacterContext(text: string): TextContext['characters'] {
    const active = this.extractCharacterMentions(text);
    if (active.length === 0) {return null;}

    return {
      active,
      relationships: {}, // Would require more sophisticated analysis
    };
  }

  private extractTimeContext(text: string): TextContext['timeframe'] {
    const timeContext = this.extractTimeReferences(text);
    if (!timeContext) {return null;}

    return {
      ...timeContext,
      significance: 0.5, // Default significance
    };
  }

  private extractThemeContext(text: string): TextContext['themes'] {
    // Simple theme extraction based on keyword frequency
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const wordFreq: Record<string, number> = {};

    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });

    const themes = Object.entries(wordFreq)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);

    return themes.length > 0 ? themes : null;
  }
}
