import type { ProcessedText } from '../../text/DramaticaProcessor';
import ThemeAnalyzer from '../ThemeAnalyzer';

describe('ThemeAnalyzer', () => {
  let themeAnalyzer: ThemeAnalyzer;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    themeAnalyzer = new ThemeAnalyzer();
    mockProcessedText = {
      elements: {
        themes: [
          {
            text: 'redemption',
            context: 'A story about seeking redemption through sacrifice',
          },
          {
            text: 'love',
            context: 'The power of love to transform lives',
          },
        ],
        characters: [
          { text: 'John', context: 'Main character seeking redemption' },
          { text: 'Mary', context: 'Love interest who helps John' },
        ],
        plotDynamics: [
          { text: 'sacrifice', context: 'John sacrifices everything for redemption' },
          { text: 'transformation', context: 'Love transforms both characters' },
        ],
      },
      temporalFlow: {
        stages: [
          {
            text: 'John seeks redemption through sacrifice. His journey begins with a deep need for atonement.',
            type: 'beginning',
          },
          {
            text: 'As John and Mary grow closer, their love becomes a central force in the story.',
            type: 'middle',
          },
          {
            text: 'Through his ultimate sacrifice and the power of love, John finds redemption.',
            type: 'end',
          },
        ],
      },
    } as ProcessedText;
  });

  describe('analyzeThemes', () => {
    it('should analyze explicit themes from processed text', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      expect(result.themes).toBeDefined();
      expect(result.themes.redemption).toBeDefined();
      expect(result.themes.love).toBeDefined();

      const redemptionTheme = result.themes.redemption;
      expect(redemptionTheme.strength).toBeGreaterThan(0);
      expect(redemptionTheme.occurrences.length).toBeGreaterThan(0);
      expect(redemptionTheme.relatedThemes).toContain('sacrifice');
    });

    it('should calculate theme strength based on occurrences and variations', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      const redemptionTheme = result.themes.redemption;
      expect(redemptionTheme.strength).toBeGreaterThanOrEqual(0);
      expect(redemptionTheme.strength).toBeLessThanOrEqual(1);

      // Theme with strong indicators should have higher strength
      mockProcessedText.temporalFlow.stages[0].text =
        'The central theme of redemption deeply resonates throughout the story.';
      const resultWithStrongIndicators = await themeAnalyzer.analyzeThemes(mockProcessedText);
      expect(resultWithStrongIndicators.themes.redemption.strength).toBeGreaterThan(
        redemptionTheme.strength
      );
    });

    it('should identify theme variations and subthemes', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      const loveTheme = result.themes.love;
      expect(loveTheme.variations).toBeDefined();
      expect(Array.isArray(loveTheme.variations)).toBe(true);
    });

    it('should analyze theme progression across story stages', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      const redemptionTheme = result.themes.redemption;
      expect(redemptionTheme.progression).toBeDefined();
      expect(Object.keys(redemptionTheme.progression).length).toBe(
        mockProcessedText.temporalFlow.stages.length
      );
    });
  });

  describe('theme patterns and relationships', () => {
    it('should find theme patterns correctly', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      // Test exact match
      expect(result.themes.redemption.occurrences.length).toBeGreaterThan(0);

      // Test pattern variations
      mockProcessedText.elements.themes.push({
        text: 'atonement',
        context: 'Theme of atonement and forgiveness',
      });
      const resultWithVariation = await themeAnalyzer.analyzeThemes(mockProcessedText);
      expect(resultWithVariation.themes.atonement).toBeDefined();
    });

    it('should identify related themes based on relationships and co-occurrence', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      const redemptionTheme = result.themes.redemption;
      expect(redemptionTheme.relatedThemes).toContain('sacrifice');
      expect(redemptionTheme.relatedThemes).toContain('love');
    });
  });

  describe('related elements analysis', () => {
    it('should find related characters for themes', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      const redemptionTheme = result.themes.redemption;
      const relatedCharacters = redemptionTheme.occurrences
        .flatMap(occ => occ.relatedElements)
        .filter(el => el.type === 'character')
        .map(el => el.element);

      expect(relatedCharacters).toContain('John');
    });

    it('should find related plot elements for themes', async () => {
      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);

      const redemptionTheme = result.themes.redemption;
      const relatedPlots = redemptionTheme.occurrences
        .flatMap(occ => occ.relatedElements)
        .filter(el => el.type === 'plot')
        .map(el => el.element);

      expect(relatedPlots).toContain('sacrifice');
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle empty processed text', async () => {
      const emptyProcessedText = {
        elements: {
          themes: [],
          characters: [],
          plotDynamics: [],
        },
        temporalFlow: {
          stages: [],
        },
      } as ProcessedText;

      const result = await themeAnalyzer.analyzeThemes(emptyProcessedText);
      expect(result.themes).toEqual({});
    });

    it('should handle themes without matches in text', async () => {
      mockProcessedText.elements.themes.push({
        text: 'nonexistent',
        context: 'A theme that does not appear in the text',
      });

      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);
      expect(result.themes.nonexistent).toBeDefined();
      expect(result.themes.nonexistent.strength).toBe(0);
      expect(result.themes.nonexistent.occurrences).toHaveLength(0);
    });

    it('should handle malformed text in stages', async () => {
      mockProcessedText.temporalFlow.stages.push({
        text: undefined as unknown as string,
        type: 'malformed',
      });

      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);
      expect(result.themes).toBeDefined();
      // Should not throw and should still analyze other valid stages
      expect(Object.keys(result.themes).length).toBeGreaterThan(0);
    });
  });

  describe('theme strength indicators', () => {
    it('should identify strong theme indicators', async () => {
      mockProcessedText.temporalFlow.stages[0].text =
        'Redemption is the central theme that deeply resonates throughout the story.';

      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);
      const redemptionTheme = result.themes.redemption;

      expect(redemptionTheme.strength).toBeGreaterThan(0.7);
    });

    it('should identify weak theme indicators', async () => {
      mockProcessedText.temporalFlow.stages[0].text =
        'Redemption is barely mentioned as a subtle undertone in the story.';

      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);
      const redemptionTheme = result.themes.redemption;

      expect(redemptionTheme.strength).toBeLessThan(0.5);
    });
  });

  describe('theme distribution analysis', () => {
    it('should calculate theme distribution across story stages', async () => {
      // Set up evenly distributed theme
      mockProcessedText.temporalFlow.stages = [
        { text: 'Redemption begins the story.', type: 'beginning' },
        { text: 'Redemption continues in the middle.', type: 'middle' },
        { text: 'Redemption concludes the story.', type: 'end' },
      ];

      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);
      const redemptionTheme = result.themes.redemption;

      // Check if progression values are relatively even
      const progressionValues = Object.values(redemptionTheme.progression);
      const average = progressionValues.reduce((a, b) => a + b) / progressionValues.length;
      const variance =
        progressionValues.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) /
        progressionValues.length;

      expect(variance).toBeLessThan(0.1); // Low variance indicates even distribution
    });

    it('should identify uneven theme distribution', async () => {
      // Set up unevenly distributed theme
      mockProcessedText.temporalFlow.stages = [
        { text: 'Redemption redemption redemption.', type: 'beginning' },
        { text: 'No mention of the theme here.', type: 'middle' },
        { text: 'Still no mention.', type: 'end' },
      ];

      const result = await themeAnalyzer.analyzeThemes(mockProcessedText);
      const redemptionTheme = result.themes.redemption;

      const progressionValues = Object.values(redemptionTheme.progression);
      expect(Math.max(...progressionValues)).toBeGreaterThan(0);
      expect(progressionValues.filter(v => v === 0).length).toBeGreaterThan(0);
    });
  });
});
