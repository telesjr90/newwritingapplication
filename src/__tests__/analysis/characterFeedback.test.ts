import { EnhancedCharacterAnalyzer } from '../utils/characterAnalyzer';
import { CharacterFeedbackGenerator } from '../utils/feedbackGenerator';

describe('Character Feedback System', () => {
    const analyzer = new EnhancedCharacterAnalyzer(mockDramaticaStructure);
    const feedbackGenerator = new CharacterFeedbackGenerator();

    test('generates comprehensive character feedback', async () => {
        const text = 'Sample character-driven story text...';
        const analysis = await analyzer.analyzeWithFeedback(text);

        expect(analysis.overall.score).toBeDefined();
        expect(analysis.development.arcProgress).toBeGreaterThan(0);
        expect(analysis.suggestions.length).toBeGreaterThan(0);
    });

    test('identifies character development issues', async () => {
        const text = 'Sample text with flat character arc...';
        const analysis = await analyzer.analyzeWithFeedback(text);

        expect(analysis.development.missingElements).toContain('character growth');
        expect(analysis.suggestions.some(s => s.type === 'arc')).toBe(true);
    });
}); 