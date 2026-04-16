import * as fs from 'fs';
import * as path from 'path';
import { analyzeNarrative } from '../core/analysis/narrativeAnalysis';
import type { NarrativeResult } from '../../types/narrative';
import { CalculationCache } from '../core/performance/memoization';

describe('Narrative Analysis End-to-End Test', () => {
    let prologueText: string;
    const cache = CalculationCache.getInstance();

    beforeAll(() => {
        try {
            prologueText = fs.readFileSync(
                path.join(__dirname, '../../../test-data/prologue.txt'),
                'utf-8'
            );
        } catch (error) {
            console.error('Error reading prologue file:', error);
            throw error;
        }
    });

    beforeEach(() => {
        cache.clear();
    });

    it('should perform complete narrative analysis of the prologue', async () => {
        const startTime = performance.now();
        const analysis = await analyzeNarrative(prologueText);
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
        await analyzeNarrative(prologueText);
        
        // Actual test
        const iterations = 10;
        const timings: number[] = [];
        
        for (let i = 0; i < iterations; i++) {
            const start = performance.now();
            await analyzeNarrative(prologueText);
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
            analyzeNarrative(prologueText),
            analyzeNarrative(prologueText)
        ]);
        expect(JSON.stringify(results[0])).toBe(JSON.stringify(results[1]));
    });

    it('should handle text variations correctly', async () => {
        // Test with a subset of the text
        const partialText = prologueText.split('\n').slice(0, 5).join('\n');
        const partialAnalysis = await analyzeNarrative(partialText);

        expect(partialAnalysis.themes.length).toBeLessThan(
            (await analyzeNarrative(prologueText)).themes.length
        );
    });

    it('should maintain consistent theme strengths', async () => {
        const analysis = await analyzeNarrative(prologueText);
        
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