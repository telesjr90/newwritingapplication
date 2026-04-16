import { PsychologicalImpactAnalyzer } from '../utils/psychologicalImpactAnalyzer';
import { EmotionTracker } from '../utils/emotionTracker';

describe('Psychological Impact Analysis', () => {
    const analyzer = new PsychologicalImpactAnalyzer();
    const emotionTracker = new EmotionTracker();

    test('analyzes emotional impact comprehensively', async () => {
        const resolution = createTestResolution();
        const character = createTestCharacter();
        const context = createTestContext();

        const impact = await analyzer.analyzePsychologicalImpact(
            resolution,
            character,
            context
        );

        expect(impact.emotional.intensity.peak).toBeGreaterThan(0);
        expect(impact.emotional.valence.shift).toBeDefined();
        expect(impact.emotional.complexity.layering).toBeGreaterThan(0);
    });

    test('tracks cognitive changes accurately', async () => {
        const impact = await analyzer.analyzePsychologicalImpact(
            createTestResolution(),
            createTestCharacter(),
            createTestContext()
        );

        expect(impact.cognitive.awareness.self).toBeGreaterThan(0);
        expect(impact.cognitive.growth.insights).toHaveLength.greaterThan(0);
        expect(impact.cognitive.beliefs.changes).toBeDefined();
    });

    test('evaluates behavioral adaptations', async () => {
        const impact = await analyzer.analyzePsychologicalImpact(
            createTestResolution(),
            createTestCharacter(),
            createTestContext()
        );

        expect(impact.behavioral.patterns.changes).toHaveLength.greaterThan(0);
        expect(impact.behavioral.adaptation.effectiveness).toBeGreaterThan(0);
        expect(impact.behavioral.responses.consistency).toBeDefined();
    });
}); 