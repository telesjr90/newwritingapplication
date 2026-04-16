import { ThemeAnalyzer } from '../../analysis/themeAnalyzer';

describe('Theme Conflicts', () => {
  let analyzer: ThemeAnalyzer;

  beforeEach(() => {
    analyzer = new ThemeAnalyzer();
  });

  describe('Conflict Detection', () => {
    it('should identify direct theme conflicts', () => {
      const text = 'Justice and corruption fought for control. The light of hope battled against the darkness of despair.';
      const analysis = analyzer.analyzeThemes(text);
      
      const patterns = analysis.patterns;
      
      // Check for justice vs corruption conflict
      expect(patterns.some(p => 
        p.type === 'contrast' && 
        p.themes.includes('justice') && 
        p.themes.includes('corruption')
      )).toBe(true);
      
      // Check theme strengths
      const justiceTheme = analysis.themes.get('justice');
      const corruptionTheme = analysis.themes.get('corruption');
      
      expect(justiceTheme).toBeDefined();
      expect(corruptionTheme).toBeDefined();
      expect(justiceTheme!.strength).toBeGreaterThan(0);
      expect(corruptionTheme!.strength).toBeGreaterThan(0);
    });

    it('should analyze conflict intensity', () => {
      const text = `
        The eternal struggle between justice and corruption intensified.
        As justice grew stronger, corruption fought back with renewed vigor.
        Their conflict reached its peak in an epic confrontation.
      `;
      const analysis = analyzer.analyzeThemes(text);
      
      const justiceTheme = analysis.themes.get('justice');
      const corruptionTheme = analysis.themes.get('corruption');
      
      expect(justiceTheme).toBeDefined();
      expect(corruptionTheme).toBeDefined();
      
      // Both themes should have high strength due to the intense conflict
      expect(justiceTheme!.strength).toBeGreaterThan(0.6);
      expect(corruptionTheme!.strength).toBeGreaterThan(0.6);
      
      // Check for contrast pattern with high strength
      const conflictPattern = analysis.patterns.find(p => 
        p.type === 'contrast' && 
        p.themes.includes('justice') && 
        p.themes.includes('corruption')
      );
      
      expect(conflictPattern).toBeDefined();
      expect(conflictPattern!.strength).toBeGreaterThan(0.6);
    });

    it('should track conflict development', () => {
      const text = `
        At first, love and power existed in harmony.
        Slowly, power began to overshadow love.
        Finally, power completely dominated, leaving no room for love.
      `;
      const analysis = analyzer.analyzeThemes(text);
      
      const loveTheme = analysis.themes.get('love');
      const powerTheme = analysis.themes.get('power');
      
      expect(loveTheme).toBeDefined();
      expect(powerTheme).toBeDefined();
      
      const loveDevelopment = analysis.development.get('love');
      const powerDevelopment = analysis.development.get('power');
      
      expect(loveDevelopment).toBeDefined();
      expect(powerDevelopment).toBeDefined();
      
      // Power should show increasing strength
      expect(powerDevelopment![powerDevelopment!.length - 1].strength)
        .toBeGreaterThan(powerDevelopment![0].strength);
    });

    it('should identify multiple concurrent conflicts', () => {
      const text = `
        As justice fought corruption, love battled against power.
        The forces of good and evil clashed on multiple fronts.
        Hope remained strong despite the encroaching darkness.
      `;
      const analysis = analyzer.analyzeThemes(text);
      
      const patterns = analysis.patterns;
      
      // Should detect both conflicts
      expect(patterns.filter(p => p.type === 'contrast').length).toBeGreaterThanOrEqual(2);
      
      // Check for specific theme pairs
      expect(patterns.some(p => 
        p.type === 'contrast' && 
        p.themes.includes('justice') && 
        p.themes.includes('corruption')
      )).toBe(true);
      
      expect(patterns.some(p => 
        p.type === 'contrast' && 
        p.themes.includes('love') && 
        p.themes.includes('power')
      )).toBe(true);
    });
  });
}); 