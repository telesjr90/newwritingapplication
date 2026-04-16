import { ThemeAnalyzer } from '../../analysis/themeAnalyzer';

describe('ThemeAnalyzer', () => {
    let analyzer: ThemeAnalyzer;

    beforeEach(() => {
        analyzer = new ThemeAnalyzer();
    });

    describe('Pattern Recognition', () => {
        it('should identify basic theme patterns', () => {
            const text = 'The love between them grew stronger as they faced the trials together. Their hearts were bound by an unbreakable bond.';
            const analysis = analyzer.analyzeThemes(text);
            
            expect(analysis.themes.get('love')).toBeDefined();
            expect(analysis.themes.get('love')?.strength).toBeGreaterThan(0.5);
            expect(analysis.themes.get('love')?.occurrences.length).toBeGreaterThan(0);
        });

        it('should detect contrasting themes', () => {
            const text = 'While justice prevailed in the kingdom, corruption festered in its shadows. The eternal struggle between right and wrong continued.';
            const analysis = analyzer.analyzeThemes(text);
            const patterns = analyzer['identifyThemePatterns'](analysis.themes);
            
            const contrastPattern = patterns.find(p => p.type === 'contrast' && 
                p.themes.includes('justice') && p.themes.includes('corruption'));
            expect(contrastPattern).toBeDefined();
        });

        it('should identify theme progression', () => {
            const text = 'At first, hope was just a flicker. As time passed, it grew stronger. Finally, hope blazed like a beacon for all to see.';
            const analysis = analyzer.analyzeThemes(text);
            const patterns = analyzer['identifyThemePatterns'](analysis.themes);
            
            const progressionPattern = patterns.find(p => p.type === 'intensifying' && p.themes.includes('hope'));
            expect(progressionPattern).toBeDefined();
        });

        it('should calculate theme strength based on context', () => {
            const text = 'The deep and true love they shared was evident in every action, every word, and every sacrifice.';
            const analysis = analyzer.analyzeThemes(text);
            
            expect(analysis.themes.get('love')?.strength).toBeGreaterThan(0.7);
        });
    });

    describe('Theme Development', () => {
        it('should track theme evolution', () => {
            const text = 'Power corrupts slowly. What started as authority became control, and finally turned into tyranny.';
            const analysis = analyzer.analyzeThemes(text);
            const development = analyzer['analyzeThemeDevelopment'](analysis.themes);
            
            const powerEvolution = development.get('power');
            expect(powerEvolution).toBeDefined();
            expect(powerEvolution?.length).toBeGreaterThan(1);
        });
    });
}); 