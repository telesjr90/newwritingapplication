"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainEvolution_1 = require("../../services/domainEvolution");
describe('DomainEvolutionTracker', () => {
    let tracker;
    const mockPreviousDomains = [
        {
            id: 'domain1',
            name: 'Domain 1',
            type: 'entity',
            attributes: {
                complexity: 0.5,
                stability: 0.8,
                importance: 0.7,
                maturity: 0.6
            },
            relationships: []
        },
        {
            id: 'domain2',
            name: 'Domain 2',
            type: 'process',
            attributes: {
                complexity: 0.6,
                stability: 0.7,
                importance: 0.8,
                maturity: 0.5
            },
            relationships: []
        }
    ];
    const mockCurrentDomains = [
        {
            id: 'domain1',
            name: 'Domain 1',
            type: 'entity',
            attributes: {
                complexity: 0.7, // Changed
                stability: 0.6, // Changed
                importance: 0.7,
                maturity: 0.6
            },
            relationships: []
        },
        {
            id: 'domain3', // New domain
            name: 'Domain 3',
            type: 'concept',
            attributes: {
                complexity: 0.4,
                stability: 0.9,
                importance: 0.6,
                maturity: 0.5
            },
            relationships: []
        }
    ];
    const mockPreviousRelationships = [
        {
            sourceId: 'domain1',
            targetId: 'domain2',
            type: 'dependency',
            strength: 0.8
        }
    ];
    const mockCurrentRelationships = [
        {
            sourceId: 'domain1',
            targetId: 'domain3',
            type: 'dependency',
            strength: 0.7
        }
    ];
    beforeEach(() => {
        tracker = domainEvolution_1.DomainEvolutionTracker.getInstance();
    });
    describe('trackEvolution', () => {
        it('detects domain additions', async () => {
            const { changes } = await tracker.trackEvolution(mockCurrentDomains, mockPreviousDomains, mockCurrentRelationships, mockPreviousRelationships);
            const additions = changes.filter(c => c.type === 'addition');
            expect(additions).toHaveLength(1);
            expect(additions[0].domainId).toBe('domain3');
            expect(additions[0].impact).toBe('medium');
        });
        it('detects domain removals', async () => {
            const { changes } = await tracker.trackEvolution(mockCurrentDomains, mockPreviousDomains, mockCurrentRelationships, mockPreviousRelationships);
            const removals = changes.filter(c => c.type === 'removal');
            expect(removals).toHaveLength(1);
            expect(removals[0].domainId).toBe('domain2');
            expect(removals[0].impact).toBe('high');
        });
        it('detects domain modifications', async () => {
            const { changes } = await tracker.trackEvolution(mockCurrentDomains, mockPreviousDomains, mockCurrentRelationships, mockPreviousRelationships);
            const modifications = changes.filter(c => c.type === 'modification');
            expect(modifications).toHaveLength(1);
            expect(modifications[0].domainId).toBe('domain1');
        });
        it('calculates evolution metrics correctly', async () => {
            const { metrics } = await tracker.trackEvolution(mockCurrentDomains, mockPreviousDomains, mockCurrentRelationships, mockPreviousRelationships);
            expect(metrics.stabilityScore).toBeGreaterThanOrEqual(0);
            expect(metrics.stabilityScore).toBeLessThanOrEqual(1);
            expect(metrics.evolutionRate).toBeGreaterThan(0);
            expect(metrics.breakingChanges).toBeGreaterThanOrEqual(0);
        });
        it('assesses change impact correctly', async () => {
            const { changes } = await tracker.trackEvolution([
                {
                    ...mockPreviousDomains[0],
                    attributes: {
                        ...mockPreviousDomains[0].attributes,
                        stability: 0.9 // Large stability change
                    }
                }
            ], mockPreviousDomains, mockCurrentRelationships, mockPreviousRelationships);
            const modification = changes.find(c => c.type === 'modification');
            expect(modification?.impact).toBe('high');
        });
    });
});
