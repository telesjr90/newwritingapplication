"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainRelationshipAnalyzer_1 = require("../utils/domainRelationshipAnalyzer");
const relationshipPatternDetector_1 = require("../utils/relationshipPatternDetector");
describe('Domain Relationship Analysis', () => {
    const relationshipAnalyzer = new domainRelationshipAnalyzer_1.DomainRelationshipAnalyzer();
    const patternDetector = new relationshipPatternDetector_1.RelationshipPatternDetector();
    test('identifies complex relationships between domains', async () => {
        const domains = createTestDomains();
        const context = createTestContext();
        const analysis = await relationshipAnalyzer
            .analyzeRelationships(domains, context);
        expect(analysis.relationships).toHaveLength.greaterThan(0);
        expect(analysis.relationships[0].characteristics.complexity)
            .toBeGreaterThan(0);
        expect(analysis.relationships[0].interactions.direct)
            .toHaveLength.greaterThan(0);
    });
    test('detects and analyzes relationship patterns', async () => {
        const relationships = createTestRelationships();
        const patterns = patternDetector.detectPatterns(relationships);
        expect(patterns).toHaveLength.greaterThan(0);
        expect(patterns[0].significance).toBeGreaterThan(0);
        expect(patterns[0].manifestations.story).toBeDefined();
    });
    test('analyzes relationship dynamics', async () => {
        const analysis = await relationshipAnalyzer
            .analyzeRelationships(createTestDomains(), createTestContext());
        expect(analysis.dynamics.flows).toHaveLength.greaterThan(0);
        expect(analysis.dynamics.tensions).toBeDefined();
        expect(analysis.dynamics.equilibrium.stability).toBeGreaterThan(0);
    });
    test('assesses systemic impact', async () => {
        const analysis = await relationshipAnalyzer
            .analyzeRelationships(createTestDomains(), createTestContext());
        expect(analysis.impact.story.structure).toBeDefined();
        expect(analysis.impact.characters.individual.size).toBeGreaterThan(0);
        expect(analysis.impact.themes.resonance).toBeGreaterThan(0);
    });
});
