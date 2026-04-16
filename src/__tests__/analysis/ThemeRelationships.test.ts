import { ThemeAnalyzer } from '../../analysis/themeAnalyzer';

describe('Theme Relationships', () => {
  let analyzer: ThemeAnalyzer;

  beforeEach(() => {
    analyzer = new ThemeAnalyzer();
  });

  describe('Theme Connections', () => {
    it('should identify related themes in close proximity', () => {
      const text = 'The pursuit of justice led to corruption of power. What started as righteous authority became a dark shadow.';
      const analysis = analyzer.analyzeThemes(text);
      
      const justiceTheme = analysis.themes.get('justice');
      const corruptionTheme = analysis.themes.get('corruption');
      const powerTheme = analysis.themes.get('power');
      
      expect(justiceTheme).toBeDefined();
      expect(corruptionTheme).toBeDefined();
      expect(powerTheme).toBeDefined();
      
      const patterns = analysis.patterns;
      expect(patterns.some(p => 
        p.type === 'contrast' && 
        p.themes.includes('justice') && 
        p.themes.includes('corruption')
      )).toBe(true);
    });

    it('should track theme development across text', () => {
      const text = 'Hope was scarce in the beginning. As time passed, a small light emerged. Finally, hope shone brightly, illuminating the path forward.';
      const analysis = analyzer.analyzeThemes(text);
      
      const hopeTheme = analysis.themes.get('hope');
      expect(hopeTheme).toBeDefined();
      
      const development = analysis.development.get('hope');
      expect(development).toBeDefined();
      expect(development!.length).toBeGreaterThan(1);
      
      // Check progression
      const stages = development!;
      expect(stages[stages.length - 1].strength).toBeGreaterThan(stages[0].strength);
    });

    it('should identify theme clusters', () => {
      const text = 'The power of love brought hope to their hearts. Justice prevailed through their unwavering faith.';
      const analysis = analyzer.analyzeThemes(text);
      
      const powerTheme = analysis.themes.get('power');
      const loveTheme = analysis.themes.get('love');
      const hopeTheme = analysis.themes.get('hope');
      const justiceTheme = analysis.themes.get('justice');
      
      expect(powerTheme).toBeDefined();
      expect(loveTheme).toBeDefined();
      expect(hopeTheme).toBeDefined();
      expect(justiceTheme).toBeDefined();
      
      // Themes should have meaningful strength values
      expect(loveTheme!.strength).toBeGreaterThan(0);
      expect(hopeTheme!.strength).toBeGreaterThan(0);
    });
  });

  describe('Theme Development', () => {
    it('should track theme evolution', () => {
      const text = `
        At first, power was just a tool.
        Gradually, it became a temptation.
        Finally, power consumed everything.
      `;
      const analysis = analyzer.analyzeThemes(text);
      
      const powerTheme = analysis.themes.get('power');
      expect(powerTheme).toBeDefined();
      
      const development = analysis.development.get('power');
      expect(development).toBeDefined();
      expect(development!.length).toBeGreaterThanOrEqual(2);
      
      // Check progression
      const stages = development!;
      expect(stages[stages.length - 1].stage).toBeGreaterThan(stages[0].stage);
    });

    it('should identify theme transformations', () => {
      const text = `
        Justice was pure and righteous.
        But power corrupted their sense of justice.
        In the end, justice became twisted by darkness.
      `;
      const analysis = analyzer.analyzeThemes(text);
      
      const justiceTheme = analysis.themes.get('justice');
      const corruptionTheme = analysis.themes.get('corruption');
      
      expect(justiceTheme).toBeDefined();
      expect(corruptionTheme).toBeDefined();
      
      const patterns = analysis.patterns;
      expect(patterns.some(p => 
        p.type === 'contrast' && 
        p.themes.includes('justice') && 
        p.themes.includes('corruption')
      )).toBe(true);
    });
  });
}); 