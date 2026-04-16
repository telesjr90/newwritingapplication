import { TextContext } from '@/services/analysis/nlp/core/TextContext';

export interface Theme {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  strength: number;
  occurrences: ThemeOccurrence[];
  relatedThemes: string[];
  sentiment: ThemeSentiment;
}

export interface ThemeOccurrence {
  position: number;
  context: string;
  strength: number;
  sentiment: number;
  characters: string[];
}

export interface ThemeStrength {
  overall: number;
  byChapter: Map<number, number>;
  progression: ThemeProgression;
}

export interface ThemeProgression {
  trend: 'increasing' | 'decreasing' | 'stable';
  startStrength: number;
  endStrength: number;
  peaks: number[];
  valleys: number[];
}

export interface ThemeSentiment {
  overall: number;
  positive: number;
  negative: number;
  neutral: number;
}

export interface ThemeContext {
  previousThemes: Theme[];
  chapterContext: Map<number, string>;
  characterContext: Map<string, string[]>;
}

export interface ThemeAnalyzer {
  detectThemes(text: string, context: TextContext): Promise<Theme[]>;
  trackThemeProgression(
    themes: Theme[],
    context: TextContext
  ): ThemeProgression;
  calculateThemeStrength(theme: Theme, context: TextContext): ThemeStrength;
  consolidateThemes(themes: Theme[]): Theme[];
}

export class LiteraryThemeAnalyzer implements ThemeAnalyzer {
  private readonly themeModels: Map<string, ThemeModel>;
  private readonly progressionTracker: ProgressionTracker;
  private readonly strengthCalculator: StrengthCalculator;
  private readonly themeConsolidator: ThemeConsolidator;

  constructor() {
    this.themeModels = new Map();
    this.progressionTracker = new ProgressionTracker();
    this.strengthCalculator = new StrengthCalculator();
    this.themeConsolidator = new ThemeConsolidator();
    this.initializeThemeModels();
  }

  private initializeThemeModels(): void {
    // Initialize common literary themes with their keywords and patterns
    this.themeModels.set('love', {
      keywords: ['love', 'passion', 'romance', 'affection', 'desire'],
      patterns: ['relationship', 'heart', 'emotion'],
      sentiment: ['positive', 'negative'],
    });

    this.themeModels.set('conflict', {
      keywords: ['struggle', 'conflict', 'battle', 'fight', 'opposition'],
      patterns: ['versus', 'against', 'overcome'],
      sentiment: ['negative', 'neutral'],
    });

    this.themeModels.set('redemption', {
      keywords: ['redemption', 'forgiveness', 'salvation', 'atonement'],
      patterns: ['change', 'growth', 'transformation'],
      sentiment: ['positive'],
    });
  }

  public async detectThemes(
    text: string,
    context: TextContext
  ): Promise<Theme[]> {
    const explicitThemes = await this.detectExplicitThemes(text);
    const implicitThemes = await this.inferImplicitThemes(text, context);
    const symbolism = await this.analyzeSymbolism(text, context);

    const allThemes = [
      ...explicitThemes,
      ...implicitThemes,
      ...this.transformSymbolsToThemes(symbolism),
    ];

    return this.consolidateThemes(allThemes);
  }

  private async detectExplicitThemes(text: string): Promise<Theme[]> {
    const themes: Theme[] = [];

    for (const [themeId, model] of this.themeModels) {
      const occurrences = this.findThemeOccurrences(text, model);
      if (occurrences.length > 0) {
        themes.push({
          id: themeId,
          name: themeId,
          description: this.generateThemeDescription(themeId, occurrences),
          keywords: model.keywords,
          strength: this.calculateInitialStrength(occurrences),
          occurrences,
          relatedThemes: [],
          sentiment: this.calculateThemeSentiment(occurrences),
        });
      }
    }

    return themes;
  }

  private async analyzeImplicitTheme(
    sentence: string,
    context: TextContext
  ): Promise<Theme | null> {
    const symbols = await this.analyzeSymbolism(sentence, context);
    if (symbols.length === 0) {
      return null;
    }

    const mainSymbol = symbols[0];
    const themeId = `implicit_${mainSymbol.pattern
      .toLowerCase()
      .replace(/\s+/g, '_')}`;
    const occurrences: ThemeOccurrence[] = [
      {
        position: context.currentPosition || 0,
        context: sentence,
        strength: mainSymbol.significance,
        sentiment: this.analyzeSentiment(sentence),
        characters: this.extractCharacters(sentence),
      },
    ];

    return {
      id: themeId,
      name: mainSymbol.pattern,
      description: `Implicit theme derived from symbolic pattern: ${mainSymbol.pattern}`,
      keywords: mainSymbol.contexts,
      strength: mainSymbol.significance,
      occurrences,
      relatedThemes: [],
      sentiment: this.calculateThemeSentiment(occurrences),
    };
  }

  private async inferImplicitThemes(
    text: string,
    context: TextContext
  ): Promise<Theme[]> {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const themes: Theme[] = [];

    for (const sentence of sentences) {
      const implicitTheme = await this.analyzeImplicitTheme(sentence, context);
      if (implicitTheme) {
        themes.push(implicitTheme);
      }
    }

    return themes;
  }

  private async analyzeSymbolism(
    text: string,
    context: TextContext
  ): Promise<symbol[]> {
    // Analyze recurring symbols and their significance
    const symbols: symbol[] = [];
    const patterns = this.identifySymbolicPatterns(text);

    for (const pattern of patterns) {
      const significance = await this.analyzeSymbolicSignificance(
        pattern,
        context
      );
      if (significance > 0.5) {
        symbols.push({
          pattern,
          significance,
          contexts: this.findSymbolContexts(text, pattern),
        });
      }
    }

    return symbols;
  }

  public trackThemeProgression(
    themes: Theme[],
    context: TextContext
  ): ThemeProgression {
    return this.progressionTracker.analyzeProgression(themes, context);
  }

  public calculateThemeStrength(
    theme: Theme,
    context: TextContext
  ): ThemeStrength {
    return this.strengthCalculator.calculate(theme, context);
  }

  public consolidateThemes(themes: Theme[]): Theme[] {
    return this.themeConsolidator.consolidate(themes);
  }

  private findThemeOccurrences(
    text: string,
    model: ThemeModel
  ): ThemeOccurrence[] {
    const occurrences: ThemeOccurrence[] = [];
    const sentences = text.split(/[.!?]+/);

    sentences.forEach((sentence, index) => {
      const strength = this.calculateOccurrenceStrength(sentence, model);
      if (strength > 0.3) {
        occurrences.push({
          position: index,
          context: sentence.trim(),
          strength,
          sentiment: this.analyzeSentiment(sentence),
          characters: this.extractCharacters(sentence),
        });
      }
    });

    return occurrences;
  }

  private calculateOccurrenceStrength(
    sentence: string,
    model: ThemeModel
  ): number {
    let strength = 0;
    const words = sentence.toLowerCase().split(/\s+/);

    // Calculate keyword matches
    const keywordMatches = model.keywords.filter(keyword =>
      words.includes(keyword.toLowerCase())
    ).length;
    strength += (keywordMatches / model.keywords.length) * 0.6;

    // Calculate pattern matches
    const patternMatches = model.patterns.filter(pattern =>
      sentence.toLowerCase().includes(pattern.toLowerCase())
    ).length;
    strength += (patternMatches / model.patterns.length) * 0.4;

    return Math.min(1, strength);
  }

  private analyzeSentiment(sentence: string): number {
    // Simplified sentiment analysis
    const positiveWords = ['good', 'great', 'happy', 'love', 'wonderful'];
    const negativeWords = ['bad', 'terrible', 'hate', 'awful', 'wrong'];

    const words = sentence.toLowerCase().split(/\s+/);
    let sentiment = 0;

    words.forEach(word => {
      if (positiveWords.includes(word)) {sentiment += 0.2;}
      if (negativeWords.includes(word)) {sentiment -= 0.2;}
    });

    return Math.max(-1, Math.min(1, sentiment));
  }

  private extractCharacters(sentence: string): string[] {
    // Simple character extraction based on capitalized words
    // In a real implementation, this would use NER or a character database
    return (
      sentence.match(/[A-Z][a-z]+/g)?.filter(word => word.length > 1) || []
    );
  }

  private calculateInitialStrength(occurrences: ThemeOccurrence[]): number {
    if (occurrences.length === 0) {return 0;}

    const totalStrength = occurrences.reduce(
      (sum, occurrence) => sum + occurrence.strength,
      0
    );
    return totalStrength / occurrences.length;
  }

  private calculateThemeSentiment(
    occurrences: ThemeOccurrence[]
  ): ThemeSentiment {
    if (occurrences.length === 0) {
      return { overall: 0, positive: 0, negative: 0, neutral: 0 };
    }

    let positive = 0;
    let negative = 0;
    let neutral = 0;

    occurrences.forEach(occurrence => {
      if (occurrence.sentiment > 0.2) {positive++;}
      else if (occurrence.sentiment < -0.2) {negative++;}
      else {neutral++;}
    });

    const total = occurrences.length;
    return {
      overall: (positive - negative) / total,
      positive: positive / total,
      negative: negative / total,
      neutral: neutral / total,
    };
  }

  private generateThemeDescription(
    themeId: string,
    occurrences: ThemeOccurrence[]
  ): string {
    const strength = this.calculateInitialStrength(occurrences);
    const sentiment = this.calculateThemeSentiment(occurrences);

    return `${
      themeId.charAt(0).toUpperCase() + themeId.slice(1)
    } theme with ${Math.round(strength * 100)}% strength and ${
      sentiment.overall > 0
        ? 'positive'
        : sentiment.overall < 0
        ? 'negative'
        : 'neutral'
    } overall sentiment.`;
  }

  private identifySymbolicPatterns(text: string): string[] {
    const patterns: string[] = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const wordFrequency = new Map<string, number>();
    const contextualPatterns = new Map<string, string[]>();

    // First pass: collect word frequencies and contexts
    sentences.forEach(sentence => {
      const words = sentence.toLowerCase().match(/\b\w+\b/g) || [];
      words.forEach(word => {
        wordFrequency.set(word, (wordFrequency.get(word) || 0) + 1);
        const contexts = contextualPatterns.get(word) || [];
        contexts.push(sentence);
        contextualPatterns.set(word, contexts);
      });
    });

    // Second pass: identify potential symbols based on:
    // 1. Frequency of occurrence
    // 2. Contextual significance
    // 3. Literary significance
    const literarySymbols = [
      'light',
      'dark',
      'water',
      'fire',
      'journey',
      'door',
      'mirror',
      'shadow',
      'heart',
      'bridge',
      'wall',
      'path',
      'garden',
      'storm',
      'sun',
      'moon',
      'star',
      'tree',
      'flower',
      'bird',
      'sea',
    ];

    wordFrequency.forEach((frequency, word) => {
      const contexts = contextualPatterns.get(word) || [];
      const isLiterary = literarySymbols.includes(word);
      const hasMultipleContexts = contexts.length >= 2;
      const isFrequent = frequency >= 3;

      if (
        (isLiterary && hasMultipleContexts) ||
        (isFrequent && hasMultipleContexts)
      ) {
        patterns.push(word);
      }
    });

    return patterns;
  }

  private async analyzeSymbolicSignificance(
    pattern: string,
    context: TextContext
  ): Promise<number> {
    let significance = 0;

    // Factor 1: Frequency in current context (30%)
    const frequencyScore = this.calculateFrequencyScore(pattern, context);
    significance += frequencyScore * 0.3;

    // Factor 2: Character association (25%)
    const characterScore = this.calculateCharacterAssociationScore(
      pattern,
      context
    );
    significance += characterScore * 0.25;

    // Factor 3: Emotional resonance (25%)
    const emotionalScore = this.calculateEmotionalScore(pattern, context);
    significance += emotionalScore * 0.25;

    // Factor 4: Narrative placement (20%)
    const placementScore = this.calculatePlacementScore(pattern, context);
    significance += placementScore * 0.2;

    return Math.min(1, significance);
  }

  private findSymbolContexts(text: string, pattern: string): string[] {
    const contexts: string[] = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const patternRegex = new RegExp(`\\b${pattern}\\b`, 'i');

    // Find direct mentions
    sentences.forEach(sentence => {
      if (patternRegex.test(sentence)) {
        contexts.push(sentence.trim());
      }
    });

    // Find related contexts (sentences before and after direct mentions)
    sentences.forEach((sentence, index) => {
      if (patternRegex.test(sentence)) {
        const prevSentence = sentences[index - 1];
        const nextSentence = sentences[index + 1];

        if (prevSentence && !contexts.includes(prevSentence)) {
          contexts.push(prevSentence.trim());
        }
        if (nextSentence && !contexts.includes(nextSentence)) {
          contexts.push(nextSentence.trim());
        }
      }
    });

    return contexts;
  }

  private transformSymbolsToThemes(symbols: symbol[]): Theme[] {
    return symbols.map(symbol => {
      const themeId = `symbolic_${symbol.pattern
        .toLowerCase()
        .replace(/\s+/g, '_')}`;
      const occurrences: ThemeOccurrence[] = symbol.contexts.map(
        (context, index) => ({
          position: index,
          context,
          strength: symbol.significance,
          sentiment: this.analyzeSentiment(context),
          characters: this.extractCharacters(context),
        })
      );

      return {
        id: themeId,
        name: `${symbol.pattern.charAt(0).toUpperCase()}${symbol.pattern.slice(
          1
        )} Symbolism`,
        description: this.generateSymbolicThemeDescription(symbol),
        keywords: [
          symbol.pattern,
          ...this.generateRelatedKeywords(symbol.pattern),
        ],
        strength: symbol.significance,
        occurrences,
        relatedThemes: this.findRelatedThemes(symbol.pattern),
        sentiment: this.calculateThemeSentiment(occurrences),
      };
    });
  }

  private calculateFrequencyScore(
    pattern: string,
    context: TextContext
  ): number {
    const text = context.previousText || '';
    const matches = text.match(new RegExp(`\\b${pattern}\\b`, 'gi'));
    const frequency = matches ? matches.length : 0;
    return Math.min(1, frequency / 10); // Normalize to 0-1
  }

  private calculateCharacterAssociationScore(
    pattern: string,
    context: TextContext
  ): number {
    if (!context.characters) {return 0;}

    const characterMentions = Array.from(context.characters).filter(
      character => {
        const regex = new RegExp(
          `\\b${character}\\b.*\\b${pattern}\\b|\\b${pattern}\\b.*\\b${character}\\b`,
          'i'
        );
        return regex.test(context.previousText || '');
      }
    );

    return Math.min(1, characterMentions.length / context.characters.size);
  }

  private calculateEmotionalScore(
    pattern: string,
    context: TextContext
  ): number {
    const patternContexts = this.findSymbolContexts(
      context.previousText || '',
      pattern
    );
    const sentiments = patternContexts.map(ctx =>
      Math.abs(this.analyzeSentiment(ctx))
    );
    return sentiments.length > 0
      ? sentiments.reduce((a, b) => a + b) / sentiments.length
      : 0;
  }

  private calculatePlacementScore(
    pattern: string,
    context: TextContext
  ): number {
    const currentPosition = context.currentPosition || 0;
    const totalLength = (context.previousText || '').length;
    if (totalLength === 0) {return 0;}

    // Give higher significance to symbols appearing at key narrative points
    // (beginning, 1/4, middle, 3/4, end)
    const keyPoints = [0, 0.25, 0.5, 0.75, 1];
    const normalizedPosition = currentPosition / totalLength;

    const distanceToKeyPoint = Math.min(
      ...keyPoints.map(point => Math.abs(normalizedPosition - point))
    );

    return 1 - Math.min(1, distanceToKeyPoint * 4);
  }

  private generateSymbolicThemeDescription(symbol: symbol): string {
    const significanceLevel =
      symbol.significance >= 0.8
        ? 'major'
        : symbol.significance >= 0.5
        ? 'significant'
        : 'minor';

    return (
      `A ${significanceLevel} symbolic theme centered around "${symbol.pattern}", ` +
      `appearing in ${symbol.contexts.length} distinct contexts with varying significance.`
    );
  }

  private generateRelatedKeywords(pattern: string): string[] {
    // Map of common symbolic associations
    const symbolAssociations: Record<string, string[]> = {
      light: ['illumination', 'truth', 'knowledge', 'hope'],
      dark: ['mystery', 'unknown', 'fear', 'shadow'],
      water: ['cleansing', 'renewal', 'life', 'flow'],
      fire: ['passion', 'destruction', 'transformation', 'power'],
      // Add more associations as needed
    };

    return symbolAssociations[pattern] || [];
  }

  private findRelatedThemes(pattern: string): string[] {
    // Map of theme relationships
    const themeRelationships: Record<string, string[]> = {
      light: ['truth', 'knowledge', 'hope'],
      dark: ['fear', 'mystery', 'unknown'],
      water: ['rebirth', 'purification', 'change'],
      fire: ['passion', 'destruction', 'rebirth'],
      // Add more relationships as needed
    };

    return themeRelationships[pattern] || [];
  }
}

interface ThemeModel {
  keywords: string[];
  patterns: string[];
  sentiment: string[];
}

interface Symbol {
  pattern: string;
  significance: number;
  contexts: string[];
}

class ProgressionTracker {
  analyzeProgression(themes: Theme[], context: TextContext): ThemeProgression {
    // Implementation for tracking theme progression through the text
    const progression: ThemeProgression = {
      trend: 'stable',
      startStrength: 0,
      endStrength: 0,
      peaks: [],
      valleys: [],
    };

    // Calculate progression metrics
    // ... implementation details ...

    return progression;
  }
}

class StrengthCalculator {
  calculate(theme: Theme, context: TextContext): ThemeStrength {
    const strength: ThemeStrength = {
      overall: 0,
      byChapter: new Map(),
      progression: {
        trend: 'stable',
        startStrength: 0,
        endStrength: 0,
        peaks: [],
        valleys: [],
      },
    };

    // Calculate strength metrics
    // ... implementation details ...

    return strength;
  }
}

class ThemeConsolidator {
  consolidate(themes: Theme[]): Theme[] {
    // Group similar themes and merge their properties
    const consolidated: Theme[] = [];
    const groups = this.groupSimilarThemes(themes);

    for (const group of groups) {
      consolidated.push(this.mergeThemes(group));
    }

    return consolidated;
  }

  private groupSimilarThemes(themes: Theme[]): Theme[][] {
    // Group themes based on similarity of keywords and contexts
    // ... implementation details ...
    return [themes];
  }

  private mergeThemes(themes: Theme[]): Theme {
    // Merge properties of similar themes
    return themes[0];
  }
}
