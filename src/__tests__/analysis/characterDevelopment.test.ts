import { CharacterDevelopmentAnalyzer } from '../utils/characterDevelopmentAnalyzer';
import { EmotionAnalyzer } from '../utils/emotionAnalyzer';

describe('Character Development Analysis', () => {
    const developmentAnalyzer = new CharacterDevelopmentAnalyzer();
    const emotionAnalyzer = new EmotionAnalyzer();

    test('tracks character arc progression', async () => {
        const text = loadTestFile('character_development.txt');
        const analysis = await developmentAnalyzer.analyzeCharacterDevelopment(
            text,
            'protagonist'
        );

        expect(analysis.arc.stages).toHaveLength(5); // Classic 5-stage arc
        expect(analysis.arc.completeness).toBeGreaterThan(80);
        expect(analysis.arc.coherence).toBeGreaterThan(70);
    });

    test('analyzes emotional journey', async () => {
        const text = loadTestFile('emotional_journey.txt');
        const analysis = await developmentAnalyzer.analyzeCharacterDevelopment(
            text,
            'protagonist'
        );

        expect(analysis.emotionalJourney.states).toHaveLength.greaterThan(0);
        expect(analysis.emotionalJourney.keyTransitions).toBeDefined();
        expect(analysis.emotionalJourney.volatility).toBeDefined();
    });

    test('identifies and categorizes conflicts', async () => {
        const text = loadTestFile('character_conflicts.txt');
        const analysis = await developmentAnalyzer.analyzeCharacterDevelopment(
            text,
            'protagonist'
        );

        expect(analysis.conflicts.internal).toBeDefined();
        expect(analysis.conflicts.external).toBeDefined();
        expect(analysis.conflicts.resolutionQuality).toBeGreaterThan(0);
    });
}); 