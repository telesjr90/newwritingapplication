"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainAnalyzer_1 = require("../utils/domainAnalyzer");
const domainElementDetector_1 = require("../utils/domainElementDetector");
describe('Domain Analysis System', () => {
    const domainAnalyzer = new domainAnalyzer_1.DomainAnalyzer();
    const elementDetector = new domainElementDetector_1.DomainElementDetector();
    test('identifies primary domain correctly', async () => {
        const text = loadTestStory('complex_story.txt');
        const context = createTestContext();
        const analysis = await domainAnalyzer.analyzeDomains(text, context);
        expect(analysis.primary.type).toBeDefined();
        expect(analysis.primary.elements).toHaveLength.greaterThan(0);
        expect(analysis.primary.characteristics.scope).toBeDefined();
    });
    test('detects and analyzes secondary domains', async () => {
        const analysis = await domainAnalyzer.analyzeDomains(loadTestStory('multi_domain_story.txt'), createTestContext());
        expect(analysis.secondary).toHaveLength.greaterThan(0);
        expect(analysis.relationships).toBeDefined();
        expect(analysis.metrics.balance).toBeGreaterThan(0);
    });
    test('analyzes domain relationships', async () => {
        const analysis = await domainAnalyzer.analyzeDomains(loadTestStory('complex_story.txt'), createTestContext());
        const relationships = analysis.relationships;
        expect(relationships).toHaveLength.greaterThan(0);
        expect(relationships[0].dynamics.interaction).toBeDefined();
        expect(relationships[0].impact.story).toBeDefined();
    });
    test('calculates domain metrics accurately', async () => {
        const analysis = await domainAnalyzer.analyzeDomains(loadTestStory('test_story.txt'), createTestContext());
        expect(analysis.metrics.coverage).toBeGreaterThan(0);
        expect(analysis.metrics.integration).toBeGreaterThan(0);
        expect(analysis.metrics.consistency).toBeDefined();
    });
});
