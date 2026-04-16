"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const impactAnalyzer_1 = require("../utils/impactAnalyzer");
const cascadeAnalyzer_1 = require("../utils/cascadeAnalyzer");
describe('Impact Analysis System', () => {
    const impactAnalyzer = new impactAnalyzer_1.ImpactAnalyzer();
    const cascadeAnalyzer = new cascadeAnalyzer_1.CascadeAnalyzer();
    test('analyzes direct impacts comprehensively', async () => {
        const relationships = createTestRelationships();
        const context = createTestContext();
        const assessment = await impactAnalyzer
            .analyzeImpact(relationships, context);
        expect(assessment.direct.story.structure).toBeDefined();
        expect(assessment.direct.character.individual.size).toBeGreaterThan(0);
        expect(assessment.direct.thematic.integration).toBeGreaterThan(0);
    });
    test('identifies and analyzes indirect impacts', async () => {
        const assessment = await impactAnalyzer
            .analyzeImpact(createTestRelationships(), createTestContext());
        expect(assessment.indirect.rippleEffects).toHaveLength.greaterThan(0);
        expect(assessment.indirect.metrics.reach).toBeGreaterThan(0);
        expect(assessment.indirect.hiddenInfluences).toBeDefined();
    });
    test('tracks cascading effects accurately', async () => {
        const direct = createTestDirectImpact();
        const indirect = createTestIndirectImpact();
        const cascading = cascadeAnalyzer.analyze(direct, indirect);
        expect(cascading.chains).toHaveLength.greaterThan(0);
        expect(cascading.propagation.intensity).toBeGreaterThan(0);
        expect(cascading.outcomes.immediate).toHaveLength.greaterThan(0);
    });
    test('generates accurate impact predictions', async () => {
        const assessment = await impactAnalyzer
            .analyzeImpact(createTestRelationships(), createTestContext());
        expect(assessment.predictions.shortTerm).toHaveLength.greaterThan(0);
        expect(assessment.predictions.scenarios.likely).toBeDefined();
        expect(assessment.predictions.confidence.overall).toBeGreaterThan(0);
    });
});
