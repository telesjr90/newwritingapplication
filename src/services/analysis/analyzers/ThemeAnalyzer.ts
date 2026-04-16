import { EventEmitter } from 'events';
import type { ThemeAnalysisResult } from 'src/types/analysis';
import type { ProcessedText } from '../text/DramaticaProcessor';

interface ThemeOccurrence {
  position: number;
  context: string;
  strength: number;
  relatedElements: Array<{
    type: 'character' | 'plot' | 'setting';
    element: string;
    connection: string;
  }>;
}

interface ThemeVariation {
  subtheme: string;
  strength: number;
  occurrences: ThemeOccurrence[];
}

class ThemeAnalyzer extends EventEmitter {
  private themePatterns = new Map<string, RegExp>([
    ['redemption', /(?:redemption|salvation|atonement|forgiveness)/i],
    ['love', /(?:love|romance|passion|affection|devotion)/i],
    ['justice', /(?:justice|fairness|righteousness|equality)/i],
    ['power', /(?:power|control|dominance|authority|influence)/i],
    ['identity', /(?:identity|self-discovery|finding oneself|who am i)/i],
    ['sacrifice', /(?:sacrifice|giving up|surrendering|letting go)/i],
    ['betrayal', /(?:betrayal|treachery|deception|disloyalty)/i],
    ['growth', /(?:growth|development|maturity|evolution)/i],
  ]);

  private themeRelationships = new Map<string, string[]>([
    ['redemption', ['sacrifice', 'justice', 'growth']],
    ['love', ['sacrifice', 'betrayal', 'identity']],
    ['justice', ['power', 'betrayal', 'redemption']],
    ['power', ['identity', 'justice', 'betrayal']],
    ['identity', ['growth', 'love', 'power']],
    ['sacrifice', ['love', 'redemption', 'growth']],
    ['betrayal', ['love', 'justice', 'power']],
    ['growth', ['identity', 'redemption', 'sacrifice']],
  ]);

  private themeIndicators = new Map<string, RegExp[]>([
    [
      'strong',
      [
        /(?:central|main|primary|key|crucial|essential)/i,
        /(?:throughout|consistently|repeatedly|always)/i,
        /(?:deeply|profoundly|significantly|greatly)/i,
      ],
    ],
    [
      'moderate',
      [
        /(?:present|visible|noticeable|apparent)/i,
        /(?:sometimes|occasionally|periodically)/i,
        /(?:moderately|somewhat|fairly|quite)/i,
      ],
    ],
    [
      'weak',
      [
        /(?:subtle|minor|slight|small)/i,
        /(?:rarely|seldom|occasionally|briefly)/i,
        /(?:slightly|barely|hardly|minimally)/i,
      ],
    ],
  ]);

  async analyzeThemes(processedText: ProcessedText): Promise<ThemeAnalysisResult> {
    const themes: ThemeAnalysisResult['themes'] = {};

    // Analyze explicit themes
    for (const theme of processedText.elements.themes) {
      const themeAnalysis = await this.analyzeTheme(theme, processedText);
      themes[theme.text] = themeAnalysis;
    }

    // Discover implicit themes
    const implicitThemes = await this.discoverImplicitThemes(processedText);
    Object.assign(themes, implicitThemes);

    // Analyze theme relationships and progression
    for (const [themeName, theme] of Object.entries(themes)) {
      theme.relatedThemes = this.findRelatedThemes(themeName, themes);
      theme.progression = this.analyzeThemeProgression(themeName, processedText);
    }

    return { themes };
  }

  private async analyzeTheme(theme: any, processedText: ProcessedText): Promise<any> {
    const mainPattern = this.findThemePattern(theme.text);
    const variations = await this.findThemeVariations(theme, processedText);
    const occurrences = this.findThemeOccurrences(theme, mainPattern, processedText);
    const strength = this.calculateThemeStrength(occurrences, variations);

    return {
      description: theme.context,
      strength,
      variations,
      occurrences,
      relatedCharacters: this.findRelatedCharacters(theme, processedText),
      progression: {}, // Will be filled later
    };
  }

  private findThemePattern(themeName: string): RegExp | undefined {
    // Try exact match first
    let pattern = this.themePatterns.get(themeName.toLowerCase());

    // If no exact match, find the closest matching pattern
    if (!pattern) {
      for (const [key, value] of this.themePatterns) {
        if (value.test(themeName)) {
          pattern = value;
          break;
        }
      }
    }

    return pattern;
  }

  private async findThemeVariations(
    theme: any,
    processedText: ProcessedText
  ): Promise<ThemeVariation[]> {
    const variations: ThemeVariation[] = [];
    const mainPattern = this.findThemePattern(theme.text);

    if (!mainPattern) return variations;

    // Look for variations in the text
    processedText.temporalFlow.stages.forEach(stage => {
      const matches = stage.text.match(mainPattern);
      if (matches) {
        matches.forEach(match => {
          const context = this.extractContext(stage.text, match);
          const subtheme = this.identifySubtheme(context, theme.text);
          if (subtheme) {
            const existing = variations.find(v => v.subtheme === subtheme);
            if (existing) {
              existing.occurrences.push({
                position: stage.text.indexOf(match) / stage.text.length,
                context,
                strength: this.calculateOccurrenceStrength(context),
                relatedElements: this.findRelatedElements(context, processedText),
              });
              existing.strength = Math.max(
                existing.strength,
                this.calculateOccurrenceStrength(context)
              );
            } else {
              variations.push({
                subtheme,
                strength: this.calculateOccurrenceStrength(context),
                occurrences: [
                  {
                    position: stage.text.indexOf(match) / stage.text.length,
                    context,
                    strength: this.calculateOccurrenceStrength(context),
                    relatedElements: this.findRelatedElements(context, processedText),
                  },
                ],
              });
            }
          }
        });
      }
    });

    return variations;
  }

  private findThemeOccurrences(
    theme: any,
    pattern: RegExp | undefined,
    processedText: ProcessedText
  ): ThemeOccurrence[] {
    const occurrences: ThemeOccurrence[] = [];

    if (!pattern) return occurrences;

    processedText.temporalFlow.stages.forEach(stage => {
      const matches = stage.text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const context = this.extractContext(stage.text, match);
          occurrences.push({
            position: stage.text.indexOf(match) / stage.text.length,
            context,
            strength: this.calculateOccurrenceStrength(context),
            relatedElements: this.findRelatedElements(context, processedText),
          });
        });
      }
    });

    return occurrences;
  }

  private extractContext(text: string, match: string): string {
    const contextWindow = 100; // Characters before and after
    const start = Math.max(0, text.indexOf(match) - contextWindow);
    const end = Math.min(text.length, text.indexOf(match) + match.length + contextWindow);
    return text.slice(start, end);
  }

  private identifySubtheme(context: string, mainTheme: string): string | null {
    // Implementation of subtheme identification
    return null;
  }

  private calculateOccurrenceStrength(context: string): number {
    let strength = 0.5; // Base strength

    // Check for strength indicators
    for (const [level, patterns] of this.themeIndicators) {
      for (const pattern of patterns) {
        if (pattern.test(context)) {
          switch (level) {
            case 'strong':
              strength = Math.min(strength + 0.3, 1.0);
              break;
            case 'moderate':
              strength = Math.min(strength + 0.1, 1.0);
              break;
            case 'weak':
              strength = Math.max(strength - 0.2, 0.0);
              break;
          }
        }
      }
    }

    return strength;
  }

  private findRelatedElements(
    context: string,
    processedText: ProcessedText
  ): Array<{
    type: 'character' | 'plot' | 'setting';
    element: string;
    connection: string;
  }> {
    const relatedElements: Array<{
      type: 'character' | 'plot' | 'setting';
      element: string;
      connection: string;
    }> = [];

    // Find related characters
    processedText.elements.characters.forEach(char => {
      if (context.includes(char.text)) {
        relatedElements.push({
          type: 'character',
          element: char.text,
          connection: this.determineConnection(context, char.text),
        });
      }
    });

    // Find related plot elements
    processedText.elements.plotDynamics.forEach(plot => {
      if (context.includes(plot.text)) {
        relatedElements.push({
          type: 'plot',
          element: plot.text,
          connection: this.determineConnection(context, plot.text),
        });
      }
    });

    return relatedElements;
  }

  private determineConnection(context: string, element: string): string {
    // Implementation of connection determination
    return 'related';
  }

  private calculateThemeStrength(
    occurrences: ThemeOccurrence[],
    variations: ThemeVariation[]
  ): number {
    if (occurrences.length === 0) return 0;

    // Calculate base strength from occurrences
    const occurrenceStrength =
      occurrences.reduce((sum, occ) => sum + occ.strength, 0) / occurrences.length;

    // Factor in variations
    const variationBonus = variations.length > 0 ? 0.2 : 0;

    // Factor in distribution
    const positions = occurrences.map(o => o.position);
    const distribution = this.calculateDistribution(positions);

    return Math.min(occurrenceStrength + variationBonus + distribution * 0.2, 1.0);
  }

  private calculateDistribution(positions: number[]): number {
    if (positions.length < 2) return 0;

    // Calculate how evenly the positions are distributed
    positions.sort((a, b) => a - b);
    const gaps = [];
    for (let i = 1; i < positions.length; i++) {
      gaps.push(positions[i] - positions[i - 1]);
    }

    const avgGap = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    const variance = gaps.reduce((sum, gap) => sum + Math.pow(gap - avgGap, 2), 0) / gaps.length;

    return 1 - Math.min(variance * 4, 1); // Higher variance = lower score
  }

  private findRelatedThemes(themeName: string, themes: ThemeAnalysisResult['themes']): string[] {
    const relatedThemes = new Set<string>();

    // Check predefined relationships
    const predefinedRelations = this.themeRelationships.get(themeName.toLowerCase()) || [];
    predefinedRelations.forEach(related => {
      if (themes[related]) {
        relatedThemes.add(related);
      }
    });

    // Check co-occurrence
    Object.entries(themes).forEach(([otherTheme, themeData]) => {
      if (otherTheme !== themeName) {
        const coOccurrence = this.calculateThemeCoOccurrence(
          themes[themeName].occurrences,
          themeData.occurrences
        );
        if (coOccurrence > 0.3) {
          relatedThemes.add(otherTheme);
        }
      }
    });

    return Array.from(relatedThemes);
  }

  private calculateThemeCoOccurrence(
    occurrences1: ThemeOccurrence[],
    occurrences2: ThemeOccurrence[]
  ): number {
    let coOccurrences = 0;
    const proximityThreshold = 0.1; // 10% of text length

    occurrences1.forEach(occ1 => {
      occurrences2.forEach(occ2 => {
        if (Math.abs(occ1.position - occ2.position) <= proximityThreshold) {
          coOccurrences++;
        }
      });
    });

    return coOccurrences / Math.max(occurrences1.length, occurrences2.length);
  }

  private analyzeThemeProgression(
    themeName: string,
    processedText: ProcessedText
  ): {
    [key: string]: number;
  } {
    const progression: { [key: string]: number } = {};

    processedText.temporalFlow.stages.forEach((stage, index) => {
      const stageKey = `stage_${index}`;
      const pattern = this.findThemePattern(themeName);

      if (pattern) {
        const matches = stage.text.match(pattern);
        if (matches) {
          const occurrences = matches.map(match => ({
            context: this.extractContext(stage.text, match),
            position: stage.text.indexOf(match) / stage.text.length,
          }));

          progression[stageKey] =
            occurrences.reduce(
              (sum, occ) => sum + this.calculateOccurrenceStrength(occ.context),
              0
            ) / occurrences.length;
        } else {
          progression[stageKey] = 0;
        }
      }
    });

    return progression;
  }
}

export const themeAnalyzer = new ThemeAnalyzer();
export default ThemeAnalyzer;
