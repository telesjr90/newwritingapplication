"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const psychologicalImpactAnalyzer_1 = require("../utils/psychologicalImpactAnalyzer");
const emotionTracker_1 = require("../utils/emotionTracker");
describe('Psychological Impact Analysis', () => {
    const analyzer = new psychologicalImpactAnalyzer_1.PsychologicalImpactAnalyzer();
    const emotionTracker = new emotionTracker_1.EmotionTracker();
    test('analyzes emotional impact comprehensively', async () => {
        const resolution = createTestResolution();
        const character = createTestCharacter();
        const context = createTestContext();
        const impact = await analyzer.analyzePsychologicalImpact(resolution, character, context);
        expect(impact.emotional.intensity.peak).toBeGreaterThan(0);
        expect(impact.emotional.valence.shift).toBeDefined();
        expect(impact.emotional.complexity.layering).toBeGreaterThan(0);
    });
    test('tracks cognitive changes accurately', async () => {
        const impact = await analyzer.analyzePsychologicalImpact(createTestResolution(), createTestCharacter(), createTestContext());
        expect(impact.cognitive.awareness.self).toBeGreaterThan(0);
        expect(impact.cognitive.growth.insights).toHaveLength.greaterThan(0);
        expect(impact.cognitive.beliefs.changes).toBeDefined();
    });
    test('evaluates behavioral adaptations', async () => {
        const impact = await analyzer.analyzePsychologicalImpact(createTestResolution(), createTestCharacter(), createTestContext());
        expect(impact.behavioral.patterns.changes).toHaveLength.greaterThan(0);
        expect(impact.behavioral.adaptation.effectiveness).toBeGreaterThan(0);
        expect(impact.behavioral.responses.consistency).toBeDefined();
    });
});
