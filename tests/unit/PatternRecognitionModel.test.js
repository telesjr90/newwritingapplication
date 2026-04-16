"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const PatternRecognitionModel_1 = require("../../utils/analysis/PatternRecognitionModel");
describe('PatternRecognitionModel', () => {
    let matcher;
    let testData;
    beforeEach(() => {
        matcher = new PatternRecognitionModel_1.ContextAwarePatternMatcher();
        testData = {
            beliefs: [
                {
                    id: 'b1',
                    type: 'core',
                    strength: 0.9,
                    context: { domain: 'science', confidence: 0.8 }
                },
                {
                    id: 'b2',
                    type: 'derived',
                    strength: 0.7,
                    context: { domain: 'science', confidence: 0.6 }
                },
                {
                    id: 'b3',
                    type: 'core',
                    strength: 0.8,
                    context: { domain: 'philosophy', confidence: 0.9 }
                }
            ],
            relations: [
                {
                    id: 'r1',
                    sourceId: 'b1',
                    targetId: 'b2',
                    type: 'supports',
                    strength: 0.8
                },
                {
                    id: 'r2',
                    sourceId: 'b2',
                    targetId: 'b3',
                    type: 'influences',
                    strength: 0.6
                }
            ]
        };
    });
    describe('Pattern Detection', () => {
        it('should detect basic patterns', async () => {
            const patterns = await matcher.detectPatterns(testData.beliefs, testData.relations);
            expect(patterns.length).toBeGreaterThan(0);
            expect(patterns[0]).toHaveProperty('confidence');
            expect(patterns[0]).toHaveProperty('type');
        });
        it('should identify domain-specific patterns', async () => {
            const patterns = await matcher.detectDomainPatterns(testData.beliefs, 'science');
            expect(patterns.length).toBe(2);
            patterns.forEach(pattern => {
                expect(pattern.context.domain).toBe('science');
            });
        });
        it('should detect cross-domain influences', async () => {
            const influences = await matcher.detectCrossDomainInfluences(testData.beliefs, testData.relations);
            expect(influences).toHaveLength(1);
            expect(influences[0].sourceDomain).toBe('science');
            expect(influences[0].targetDomain).toBe('philosophy');
        });
    });
    describe('Pattern Analysis', () => {
        it('should calculate pattern strength', async () => {
            const pattern = {
                id: 'p1',
                type: 'hierarchical',
                nodes: ['b1', 'b2'],
                confidence: 0.8,
                context: { domain: 'science' }
            };
            const strength = await matcher.calculatePatternStrength(pattern);
            expect(strength).toBeGreaterThan(0);
            expect(strength).toBeLessThanOrEqual(1);
        });
        it('should validate pattern consistency', async () => {
            const pattern = {
                id: 'p1',
                type: 'hierarchical',
                nodes: ['b1', 'b2'],
                confidence: 0.8,
                context: { domain: 'science' }
            };
            const isValid = await matcher.validatePattern(pattern, testData.beliefs, testData.relations);
            expect(isValid).toBe(true);
        });
        it('should detect pattern conflicts', async () => {
            const conflictingPattern = {
                id: 'p2',
                type: 'hierarchical',
                nodes: ['b2', 'b1'], // Reversed hierarchy
                confidence: 0.7,
                context: { domain: 'science' }
            };
            const conflicts = await matcher.detectPatternConflicts([
                {
                    id: 'p1',
                    type: 'hierarchical',
                    nodes: ['b1', 'b2'],
                    confidence: 0.8,
                    context: { domain: 'science' }
                },
                conflictingPattern
            ]);
            expect(conflicts).toHaveLength(1);
            expect(conflicts[0].severity).toBeGreaterThan(0.5);
        });
    });
    describe('Performance and Edge Cases', () => {
        it('should handle large pattern sets efficiently', async () => {
            const largeBeliefs = Array(100).fill(null).map((_, i) => ({
                id: `b${i}`,
                type: 'core',
                strength: Math.random(),
                context: { domain: 'test', confidence: Math.random() }
            }));
            const start = performance.now();
            const patterns = await matcher.detectPatterns(largeBeliefs, []);
            const duration = performance.now() - start;
            expect(duration).toBeLessThan(500); // 500ms max
            expect(patterns).toBeDefined();
        });
        it('should handle invalid pattern data', async () => {
            const invalidPattern = {
                id: 'invalid',
                type: 'unknown',
                nodes: ['nonexistent'],
                confidence: 2.0, // Invalid confidence value
                context: { domain: 'test' }
            };
            await expect(matcher.validatePattern(invalidPattern, [], [])).rejects.toThrow('Invalid pattern data');
        });
        it('should handle circular pattern dependencies', async () => {
            const circularBeliefs = [
                ...testData.beliefs,
                {
                    id: 'b4',
                    type: 'derived',
                    strength: 0.7,
                    context: { domain: 'science', confidence: 0.6 }
                }
            ];
            const circularRelations = [
                ...testData.relations,
                {
                    id: 'r3',
                    sourceId: 'b4',
                    targetId: 'b1',
                    type: 'influences',
                    strength: 0.7
                }
            ];
            const patterns = await matcher.detectPatterns(circularBeliefs, circularRelations);
            const circularPatterns = patterns.filter(p => p.type === 'circular');
            expect(circularPatterns).toHaveLength(1);
        });
    });
});
