"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const contextAnalyzer_1 = require("../utils/contextAnalyzer");
const thematicAnalyzer_1 = require("../utils/thematicAnalyzer");
describe('Context Analysis System', () => {
    const contextAnalyzer = new contextAnalyzer_1.ContextAnalyzer();
    const thematicAnalyzer = new thematicAnalyzer_1.ThematicAnalyzer();
    test('analyzes narrative context comprehensively', async () => {
        const story = createTestStory();
        const analysis = await contextAnalyzer.analyzeContext(story);
        expect(analysis.narrative.phase.current).toBeDefined();
        expect(analysis.narrative.threads.active).toHaveLength.greaterThan(0);
        expect(analysis.narrative.pacing.recommendations).toBeDefined();
    });
    test('identifies and analyzes themes effectively', async () => {
        const story = createTestStory();
        const themeAnalysis = await thematicAnalyzer.identifyThemes(story);
        expect(themeAnalysis.primary).toHaveLength.greaterThan(0);
        expect(themeAnalysis.relationships).toBeDefined();
        expect(themeAnalysis.emerging).toBeDefined();
    });
    test('tracks theme development', async () => {
        const story = createTestStory();
        const themes = await thematicAnalyzer.identifyThemes(story);
        const development = thematicAnalyzer.analyzeThemeDevelopment(themes);
        expect(development.strength.size).toBeGreaterThan(0);
        expect(development.evolution).toHaveLength.greaterThan(0);
        expect(development.consistency).toBeDefined();
    });
    test('analyzes structural context', async () => {
        const story = createTestStory();
        const analysis = await contextAnalyzer.analyzeContext(story);
        expect(analysis.structural.beats.completed).toBeDefined();
        expect(analysis.structural.arcs.intersections).toHaveLength.greaterThan(0);
        expect(analysis.structural.tension.progression).toBeDefined();
    });
});
