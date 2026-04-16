"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const conflictDetector_1 = require("../utils/conflictDetector");
const conflictPatternMatcher_1 = require("../utils/conflictPatternMatcher");
describe('Conflict Detection System', () => {
    const detector = new conflictDetector_1.ConflictDetector();
    const patternMatcher = new conflictPatternMatcher_1.ConflictPatternMatcher();
    test('identifies multiple types of conflicts', async () => {
        const text = loadTestFile('complex_conflict.txt');
        const result = await detector.detectConflicts(text);
        expect(result.conflicts).toHaveLength.greaterThan(0);
        expect(result.conflicts.some(c => c.type.primary === 'internal')).toBe(true);
        expect(result.conflicts.some(c => c.type.primary === 'external')).toBe(true);
    });
    test('tracks conflict progression', async () => {
        const text = loadTestFile('conflict_progression.txt');
        const result = await detector.detectConflicts(text);
        const mainConflict = result.conflicts[0];
        expect(mainConflict.progression).toHaveLength.greaterThan(1);
        expect(mainConflict.progression[0].stage).toBe('initiation');
        expect(mainConflict.progression[mainConflict.progression.length - 1].stage)
            .toBe('resolution');
    });
    test('identifies conflict patterns', async () => {
        const text = loadTestFile('pattern_conflict.txt');
        const result = await detector.detectConflicts(text);
        expect(result.patterns).toHaveLength.greaterThan(0);
        expect(result.patterns[0].effectiveness).toBeGreaterThan(0);
        expect(result.metrics.patternDiversity).toBeGreaterThan(0);
    });
    test('analyzes resolution quality', async () => {
        const text = loadTestFile('conflict_resolution.txt');
        const result = await detector.detectConflicts(text);
        expect(result.resolutions).toHaveLength.greaterThan(0);
        expect(result.resolutions[0].quality).toBeGreaterThan(0);
        expect(result.metrics.resolutionRate).toBeGreaterThan(0);
    });
});
