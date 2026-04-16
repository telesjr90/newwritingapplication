import { Theme, ThemeOccurrence } from '@/services/analysis/theme/types';

interface ThemePattern {
  name: string;
  keywords: string[];
  relatedThemes: string[];
}

export class ThemeAnalyzer {
  private static readonly COMMON_THEMES: ThemePattern[] = [
    {
      name: 'Love',
      keywords: ['love', 'romance', 'passion', 'heart', 'affection', 'relationship'],
      relatedThemes: ['Family', 'Sacrifice', 'Loss']
    },
    {
      name: 'Redemption',
      keywords: ['redemption', 'forgiveness', 'change', 'transformation', 'growth'],
      relatedThemes: ['Justice', 'Morality', 'Identity']
    },
    {
      name: 'Power',
      keywords: ['power', 'control', 'authority', 'influence', 'dominance'],
      relatedThemes: ['Corruption', 'Leadership', 'Responsibility']
    },
    {
      name: 'Identity',
      keywords: ['identity', 'self', 'discovery', 'belonging', 'purpose'],
      relatedThemes: ['Growth', 'Family', 'Society']
    },
    {
      name: 'Justice',
      keywords: ['justice', 'fairness', 'law', 'right', 'wrong', 'morality'],
      relatedThemes: ['Redemption', 'Power', 'Society']
    }
  ];

  public async analyzeThemes(text: string): Promise<Theme[]> {
    const themes: Theme[] = [];
    const paragraphs = text.split(/\n\s*\n/);

    for (const themePattern of ThemeAnalyzer.COMMON_THEMES) {
      const occurrences = this.findThemeOccurrences(text, themePattern);

      if (occurrences.length > 0) {
        themes.push({
          name: themePattern.name,
          strength: this.calculateThemeStrength(text, themePattern, occurrences),
          occurrences,
          relatedThemes: this.findRelatedThemes(text, themePattern)
        });
      }
    }

    // Sort themes by strength in descending order
    return themes.sort((a, b) => b.strength - a.strength);
  }

  private findThemeOccurrences(text: string, theme: ThemePattern): ThemeOccurrence[] {
    const occurrences: ThemeOccurrence[] = [];
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];

    sentences.forEach((sentence, index) => {
      const lowerSentence = sentence.toLowerCase();

      for (const keyword of theme.keywords) {
        if (lowerSentence.includes(keyword)) {
          occurrences.push({
            excerpt: sentence.trim(),
            position: index,
            keyword,
            context: this.getContext(text, sentence)
          });
          break;  // Only count each sentence once per theme
        }
      }
    });

    return occurrences;
  }

  private calculateThemeStrength(
    text: string,
    theme: ThemePattern,
    occurrences: ThemeOccurrence[]
  ): number {
    const totalSentences = (text.match(/[^.!?]+[.!?]+/g) || []).length;
    const occurrenceRatio = occurrences.length / totalSentences;

    // Calculate keyword density
    const keywordMatches = theme.keywords.reduce((count, keyword) => {
      const regex = new RegExp(keyword, 'gi');
      return count + (text.match(regex)?.length || 0);
    }, 0);

    const words = text.split(/\s+/).length;
    const keywordDensity = keywordMatches / words;

    // Combine metrics with weights
    const strength = (occurrenceRatio * 0.6) + (keywordDensity * 0.4);
    return Math.min(1, strength * 10);  // Normalize to [0,1] and scale
  }

  private findRelatedThemes(text: string, theme: ThemePattern): string[] {
    const relatedThemes = new Set<string>();

    // Check predefined relationships
    theme.relatedThemes.forEach(relatedTheme => {
      const relatedPattern = ThemeAnalyzer.COMMON_THEMES.find(t => t.name === relatedTheme);
      if (relatedPattern && this.isThemePresent(text, relatedPattern)) {
        relatedThemes.add(relatedTheme);
      }
    });

    // Check co-occurrence in paragraphs
    const paragraphs = text.split(/\n\s*\n/);
    paragraphs.forEach(paragraph => {
      const paragraph_lc = paragraph.toLowerCase();

      // If this paragraph contains the main theme
      if (theme.keywords.some(keyword => paragraph_lc.includes(keyword))) {
        // Check for other themes in the same paragraph
        ThemeAnalyzer.COMMON_THEMES.forEach(otherTheme => {
          if (otherTheme.name !== theme.name &&
              otherTheme.keywords.some(keyword => paragraph_lc.includes(keyword))) {
            relatedThemes.add(otherTheme.name);
          }
        });
      }
    });

    return Array.from(relatedThemes);
  }

  private getContext(text: string, sentence: string): string {
    const sentenceIndex = text.indexOf(sentence);
    const start = Math.max(0, sentenceIndex - 100);
    const end = Math.min(text.length, sentenceIndex + sentence.length + 100);
    return text.slice(start, end);
  }

  private isThemePresent(text: string, theme: ThemePattern): boolean {
    const text_lc = text.toLowerCase();
    return theme.keywords.some(keyword => text_lc.includes(keyword));
  }
}
