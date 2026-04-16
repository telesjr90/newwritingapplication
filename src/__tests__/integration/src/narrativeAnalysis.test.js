"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const narrativeAnalysis_1 = require("../../utils/narrativeAnalysis");
const memoization_1 = require("../../utils/memoization");
describe('Narrative Analysis End-to-End Test', () => {
    let prologueText;
    const cache = memoization_1.CalculationCache.getInstance();
    beforeAll(() => {
        try {
            prologueText = fs.readFileSync(path.join(__dirname, '../../../test-data/prologue.txt'), 'utf-8');
        }
        catch (error) {
            console.error('Error reading prologue file:', error);
            throw error;
        }
    });
    beforeEach(() => {
        cache.clear();
    });
    it('should perform complete narrative analysis of the prologue', async () => {
        const startTime = performance.now();
        const analysis = await (0, narrativeAnalysis_1.analyzeNarrative)(prologueText);
        const endTime = performance.now();
        console.log(`Analysis completed in ${endTime - startTime}ms`);
        // Basic structure checks
        expect(analysis).toBeDefined();
        expect(analysis.characters).toBeInstanceOf(Array);
        expect(analysis.themes).toBeInstanceOf(Array);
        expect(analysis.plotPoints).toBeInstanceOf(Array);
        // Character analysis checks
        const expectedCharacters = ['Miles', 'Perroxian', 'MeeMaw'];
        expectedCharacters.forEach(characterName => {
            const found = analysis.characters.some(c => c.name === characterName);
            expect(found).toBeTruthy();
        });
        // Theme analysis checks
        const expectedThemes = ['magic', 'hope', 'conflict', 'divinity', 'family', 'mythology'];
        expectedThemes.forEach(themeName => {
            const theme = analysis.themes.find(t => t.name.toLowerCase() === themeName.toLowerCase());
            expect(theme).toBeDefined();
            expect(theme?.strength).toBeGreaterThan(0);
            expect(theme?.references.length).toBeGreaterThan(0);
        });
        // Plot points analysis
        expect(analysis.plotPoints.length).toBeGreaterThan(10);
        analysis.plotPoints.forEach(point => {
            expect(point.id).toBeDefined();
            expect(point.description.length).toBeGreaterThan(0);
            expect(point.type).toBe('event');
            expect(point.importance).toBeGreaterThanOrEqual(0);
            expect(point.importance).toBeLessThanOrEqual(1);
        });
    });
    it('should use memoization for repeated analysis', async () => {
        // Warm up
        await (0, narrativeAnalysis_1.analyzeNarrative)(prologueText);
        // Actual test
        const iterations = 10;
        const timings = [];
        for (let i = 0; i < iterations; i++) {
            const start = performance.now();
            await (0, narrativeAnalysis_1.analyzeNarrative)(prologueText);
            const end = performance.now();
            timings.push(end - start);
        }
        console.log('Analysis timings:', timings);
        // Calculate average of first half vs second half
        const midPoint = Math.floor(iterations / 2);
        const firstHalfAvg = timings.slice(0, midPoint).reduce((a, b) => a + b, 0) / midPoint;
        const secondHalfAvg = timings.slice(midPoint).reduce((a, b) => a + b, 0) / (iterations - midPoint);
        console.log(`Average time - First half: ${firstHalfAvg}ms, Second half: ${secondHalfAvg}ms`);
        // Test if later runs are not significantly slower (allowing for more variance)
        expect(secondHalfAvg * 2).toBeLessThanOrEqual(firstHalfAvg * 3);
        // Results should still be consistent
        const results = await Promise.all([
            (0, narrativeAnalysis_1.analyzeNarrative)(prologueText),
            (0, narrativeAnalysis_1.analyzeNarrative)(prologueText)
        ]);
        expect(JSON.stringify(results[0])).toBe(JSON.stringify(results[1]));
    });
    it('should handle text variations correctly', async () => {
        // Test with a subset of the text
        const partialText = prologueText.split('\n').slice(0, 5).join('\n');
        const partialAnalysis = await (0, narrativeAnalysis_1.analyzeNarrative)(partialText);
        expect(partialAnalysis.themes.length).toBeLessThan((await (0, narrativeAnalysis_1.analyzeNarrative)(prologueText)).themes.length);
    });
    it('should maintain consistent theme strengths', async () => {
        const analysis = await (0, narrativeAnalysis_1.analyzeNarrative)(prologueText);
        // Check theme strength consistency
        analysis.themes.forEach(theme => {
            expect(theme.strength).toBeGreaterThan(0);
            expect(theme.strength).toBeLessThanOrEqual(1);
        });
        // Verify strongest themes
        const strongestThemes = analysis.themes
            .filter(theme => theme.strength > 0.5)
            .map(theme => theme.name.toLowerCase());
        expect(strongestThemes).toContain('magic');
        expect(strongestThemes).toContain('conflict');
    });
});
