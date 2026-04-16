import { Theme, ThemePattern, ThemeDevelopment } from '../types/analysis';

export class ThemeAnalyzer {
  private readonly themeKeywords = new Map<string, string[]>([
    ['love', ['love', 'heart', 'affection', 'passion', 'bond']],
    ['power', ['power', 'authority', 'control', 'influence', 'dominance']],
    ['justice', ['justice', 'right', 'fair', 'moral', 'truth']],
    ['corruption', ['corruption', 'evil', 'darkness', 'shadow', 'wrong']],
    ['hope', ['hope', 'light', 'beacon', 'future', 'promise']]
  ]);

  analyzeThemes(text: string): {
    themes: Map<string, Theme>,
    patterns: ThemePattern[],
    development: Map<string, ThemeDevelopment[]>
  } {
    const themes = this.identifyThemes(text);
    const patterns = this.identifyThemePatterns(themes);
    const development = this.analyzeThemeDevelopment(themes);

    return {
      themes,
      patterns,
      development
    };
  }

  private identifyThemes(text: string): Map<string, Theme> {
    const themes = new Map<string, Theme>();
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    
    for (const [themeName, keywords] of this.themeKeywords) {
      const occurrences: { sentence: string, position: number }[] = [];
      let strength = 0;

      sentences.forEach((sentence, index) => {
        const lowerSentence = sentence.toLowerCase();
        const matches = keywords.filter(keyword => 
          lowerSentence.includes(keyword.toLowerCase())
        );

        if (matches.length > 0) {
          occurrences.push({
            sentence: sentence.trim(),
            position: index
          });
          
          // Calculate strength based on keyword density and position
          strength += matches.length / keywords.length;
          strength += (sentences.length - index) / sentences.length; // Later occurrences have more impact
        }
      });

      if (occurrences.length > 0) {
        themes.set(themeName, {
          name: themeName,
          strength: Math.min(strength / sentences.length, 1),
          occurrences
        });
      }
    }

    return themes;
  }

  private identifyThemePatterns(themes: Map<string, Theme>): ThemePattern[] {
    const patterns: ThemePattern[] = [];
    const themeEntries = Array.from(themes.entries());

    // Identify contrasting themes
    const contrastPairs = [
      ['justice', 'corruption'],
      ['hope', 'despair'],
      ['love', 'hate']
    ];

    for (const [theme1, theme2] of contrastPairs) {
      if (themes.has(theme1) && themes.has(theme2)) {
        patterns.push({
          type: 'contrast',
          themes: [theme1, theme2],
          strength: Math.min(themes.get(theme1)!.strength, themes.get(theme2)!.strength)
        });
      }
    }

    // Identify intensifying patterns
    for (const [themeName, theme] of themeEntries) {
      if (theme.occurrences.length >= 2) {
        const firstStrength = theme.occurrences[0].position;
        const lastStrength = theme.occurrences[theme.occurrences.length - 1].position;
        
        if (lastStrength > firstStrength) {
          patterns.push({
            type: 'intensifying',
            themes: [themeName],
            strength: theme.strength
          });
        }
      }
    }

    return patterns;
  }

  private analyzeThemeDevelopment(themes: Map<string, Theme>): Map<string, ThemeDevelopment[]> {
    const development = new Map<string, ThemeDevelopment[]>();

    for (const [themeName, theme] of themes) {
      const stages: ThemeDevelopment[] = [];
      let currentStage: ThemeDevelopment | null = null;

      theme.occurrences.forEach((occurrence, index) => {
        const stageStrength = theme.strength * ((index + 1) / theme.occurrences.length);
        
        if (!currentStage || 
            Math.abs(stageStrength - currentStage.strength) > 0.3) {
          currentStage = {
            stage: stages.length + 1,
            strength: stageStrength,
            context: occurrence.sentence
          };
          stages.push(currentStage);
        }
      });

      if (stages.length > 0) {
        development.set(themeName, stages);
      }
    }

    return development;
  }
} 