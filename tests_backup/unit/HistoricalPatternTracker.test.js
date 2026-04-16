"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const HistoricalPatternTracker_1 = require("../../utils/analysis/HistoricalPatternTracker");
describe('HistoricalPatternTracker', () => {
    let tracker;
    let testData;
    beforeEach(() => {
        tracker = new HistoricalPatternTracker_1.HistoricalPatternTracker();
        testData = {
            beliefs: [
                {
                    id: 'b1',
                    type: 'core',
                    strength: 0.9,
                    context: { domain: 'science', confidence: 0.8 }
                }
            ],
            relations: [
                {
                    id: 'r1',
                    sourceId: 'b1',
                    targetId: 'b2',
                    type: 'supports',
                    strength: 0.8
                }
            ],
            patterns: [
                {
                    id: 'p1',
                    type: 'hierarchical',
                    nodes: ['b1', 'b2'],
                    confidence: 0.8,
                    context: { domain: 'science' }
                }
            ]
        };
    });
    describe('Pattern History Tracking', () => {
        it('should track pattern evolution over time', async () => {
            const timestamp1 = Date.now();
            await tracker.recordPatterns(testData.patterns, timestamp1);
            const updatedPatterns = testData.patterns.map(p => ({
                ...p,
                confidence: p.confidence + 0.1
            }));
            const timestamp2 = timestamp1 + 1000;
            await tracker.recordPatterns(updatedPatterns, timestamp2);
            const history = await tracker.getPatternHistory('p1');
            expect(history).toHaveLength(2);
            expect(history[1].confidence).toBeGreaterThan(history[0].confidence);
        });
        it('should detect pattern trends', async () => {
            // Record multiple pattern states
            const timestamps = Array(5).fill(null).map((_, i) => Date.now() + i * 1000);
            const confidences = [0.5, 0.6, 0.7, 0.8, 0.9];
            for (let i = 0; i < timestamps.length; i++) {
                await tracker.recordPatterns([
                    { ...testData.patterns[0], confidence: confidences[i] }
                ], timestamps[i]);
            }
            const trend = await tracker.analyzePatternTrend('p1');
            expect(trend.direction).toBe('increasing');
            expect(trend.rate).toBeGreaterThan(0);
        });
        it('should identify stable patterns', async () => {
            // Record consistent pattern states
            const timestamps = Array(5).fill(null).map((_, i) => Date.now() + i * 1000);
            for (const timestamp of timestamps) {
                await tracker.recordPatterns(testData.patterns, timestamp);
            }
            const stablePatterns = await tracker.identifyStablePatterns();
            expect(stablePatterns).toContain('p1');
        });
    });
    describe('Historical Analysis', () => {
        it('should calculate pattern stability score', async () => {
            // Record slightly varying pattern states
            const timestamps = Array(5).fill(null).map((_, i) => Date.now() + i * 1000);
            const confidences = [0.8, 0.79, 0.81, 0.8, 0.8];
            for (let i = 0; i < timestamps.length; i++) {
                await tracker.recordPatterns([
                    { ...testData.patterns[0], confidence: confidences[i] }
                ], timestamps[i]);
            }
            const stability = await tracker.calculatePatternStability('p1');
            expect(stability).toBeGreaterThan(0.8); // High stability
        });
        it('should detect pattern seasonality', async () => {
            // Record cyclical pattern states
            const timestamps = Array(12).fill(null).map((_, i) => Date.now() + i * 1000);
            const confidences = Array(12).fill(null).map((_, i) => 0.8 + 0.1 * Math.sin(i * Math.PI / 6));
            for (let i = 0; i < timestamps.length; i++) {
                await tracker.recordPatterns([
                    { ...testData.patterns[0], confidence: confidences[i] }
                ], timestamps[i]);
            }
            const seasonality = await tracker.detectSeasonality('p1');
            expect(seasonality.period).toBe(12);
            expect(seasonality.confidence).toBeGreaterThan(0.7);
        });
    });
    describe('Error Handling and Edge Cases', () => {
        it('should handle missing historical data', async () => {
            const history = await tracker.getPatternHistory('nonexistent');
            expect(history).toHaveLength(0);
        });
        it('should handle invalid timestamps', async () => {
            await expect(tracker.recordPatterns(testData.patterns, -1)).rejects.toThrow('Invalid timestamp');
        });
        it('should handle pattern deletions', async () => {
            await tracker.recordPatterns(testData.patterns, Date.now());
            await tracker.deletePattern('p1');
            const history = await tracker.getPatternHistory('p1');
            expect(history).toHaveLength(0);
        });
    });
});
