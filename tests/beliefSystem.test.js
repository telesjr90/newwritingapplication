"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const beliefSystemAnalyzer_1 = require("../utils/beliefSystemAnalyzer");
const beliefNetworkAnalyzer_1 = require("../utils/beliefNetworkAnalyzer");
describe('Belief System Analysis', () => {
    const beliefSystemAnalyzer = new beliefSystemAnalyzer_1.BeliefSystemAnalyzer();
    const networkAnalyzer = new beliefNetworkAnalyzer_1.BeliefNetworkAnalyzer();
    test('analyzes belief hierarchy comprehensively', async () => {
        const character = createTestCharacter();
        const context = createTestContext();
        const analysis = await beliefSystemAnalyzer
            .analyzeBeliefSystem(character, context);
        expect(analysis.hierarchy.core.fundamentalBeliefs).toHaveLength.greaterThan(0);
        expect(analysis.hierarchy.supporting.connections).toBeDefined();
        expect(analysis.hierarchy.meta.coherence).toBeGreaterThan(0);
    });
    test('constructs and analyzes belief networks', async () => {
        const beliefs = createTestBeliefs();
        const network = await networkAnalyzer.constructNetwork(beliefs);
        expect(network.nodes).toHaveLength.greaterThan(0);
        expect(network.connections).toHaveLength.greaterThan(0);
        expect(network.metrics.density).toBeGreaterThan(0);
        expect(network.dynamics.propagationSpeed).toBeDefined();
    });
    test('identifies and analyzes belief conflicts', async () => {
        const analysis = await beliefSystemAnalyzer
            .analyzeBeliefSystem(createTestCharacter(), createTestContext());
        expect(analysis.conflicts).toHaveLength.greaterThan(0);
        expect(analysis.conflicts[0].resolution.strategy).toBeDefined();
        expect(analysis.conflicts[0].impact.systemStability).toBeGreaterThan(0);
    });
    test('evaluates value system integration', async () => {
        const analysis = await beliefSystemAnalyzer
            .analyzeBeliefSystem(createTestCharacter(), createTestContext());
        expect(analysis.values.coreValues).toHaveLength.greaterThan(0);
        expect(analysis.values.alignment.beliefAlignment).toBeGreaterThan(0);
        expect(analysis.values.evolution.maturity).toBeDefined();
    });
});
