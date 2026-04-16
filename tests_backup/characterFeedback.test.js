"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const characterAnalyzer_1 = require("../utils/characterAnalyzer");
const feedbackGenerator_1 = require("../utils/feedbackGenerator");
describe('Character Feedback System', () => {
    const analyzer = new characterAnalyzer_1.EnhancedCharacterAnalyzer(mockDramaticaStructure);
    const feedbackGenerator = new feedbackGenerator_1.CharacterFeedbackGenerator();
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
