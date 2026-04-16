"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const resolutionAnalyzer_1 = require("../utils/resolutionAnalyzer");
const resolutionPatternRecognizer_1 = require("../utils/resolutionPatternRecognizer");
describe('Resolution Analysis System', () => {
    const analyzer = new resolutionAnalyzer_1.ResolutionAnalyzer();
    const patternRecognizer = new resolutionPatternRecognizer_1.ResolutionPatternRecognizer();
    test('analyzes resolution pathways', async () => {
        const text = loadTestFile('complex_resolution.txt');
        const conflict = await createTestConflict();
        const scenes = await parseScenes(text);
        const characters = await loadTestCharacters();
        const analysis = await analyzer.analyzeResolution(conflict, scenes, characters);
        expect(analysis.pathway.stages).toHaveLength.greaterThan(1);
        expect(analysis.pathway.effectiveness).toBeGreaterThan(60);
        expect(analysis.pathway.complexity).toBeDefined();
    });
    test('identifies resolution patterns', async () => {
        const resolution = createTestResolution();
        const pathway = createTestPathway();
        const patterns = patternRecognizer.identifyPatterns(resolution, pathway);
        expect(patterns).toHaveLength.greaterThan(0);
        expect(patterns[0].effectiveness).toBeGreaterThan(0);
        expect(patterns[0].dramaticaAlignment).toBeGreaterThan(0);
    });
    test('analyzes character growth through resolution', async () => {
        const analysis = await analyzer.analyzeResolution(createTestConflict(), createTestScenes(), createTestCharacters());
        const characterGrowth = analysis.impact.characterGrowth;
        expect(characterGrowth).toHaveLength.greaterThan(0);
        expect(characterGrowth[0].transformationScore).toBeGreaterThan(0);
        expect(characterGrowth[0].growthAreas).toBeDefined();
    });
});
