"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structuralAnalyzer_1 = require("../utils/structuralAnalyzer");
const arcAnalyzer_1 = require("../utils/arcAnalyzer");
describe('Structural Analysis System', () => {
    const structuralAnalyzer = new structuralAnalyzer_1.StructuralAnalyzer();
    const arcAnalyzer = new arcAnalyzer_1.ArcAnalyzer();
    test('identifies structural patterns effectively', async () => {
        const story = createTestStory();
        const analysis = await structuralAnalyzer.analyzeStructure(story);
        expect(analysis.patterns.identified).toHaveLength.greaterThan(0);
        expect(analysis.patterns.effectiveness.size).toBeGreaterThan(0);
        expect(analysis.patterns.metrics.coherence).toBeGreaterThan(0);
    });
    test('analyzes story beats comprehensively', async () => {
        const story = createTestStory();
        const analysis = await structuralAnalyzer.analyzeStructure(story);
        expect(analysis.beats.sequence).toHaveLength.greaterThan(0);
        expect(analysis.beats.pacing.beatDensity).toBeDefined();
        expect(analysis.beats.relationships.causal).toHaveLength.greaterThan(0);
    });
    test('evaluates arc structure and progression', async () => {
        const story = createTestStory();
        const mainArc = await arcAnalyzer.analyzeMainArc(story);
        expect(mainArc.structure.keyPoints).toHaveLength.greaterThan(0);
        expect(mainArc.progression.momentum).toBeDefined();
        expect(mainArc.resolution).toBeDefined();
    });
    test('analyzes subplot integration', async () => {
        const story = createTestStory();
        const analysis = await structuralAnalyzer.analyzeStructure(story);
        expect(analysis.arcs.subplots).toHaveLength.greaterThan(0);
        expect(analysis.arcs.integration.connections).toBeDefined();
        expect(analysis.arcs.metrics.balance).toBeGreaterThan(0);
    });
});
