"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainRelationshipAnalysis_1 = require("../../services/domainRelationshipAnalysis");
describe('DomainRelationshipAnalyzer', () => {
    let analyzer;
    const mockDomains = [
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
        },
        {
            id: 'domain3',
            name: 'Domain 3',
            type: 'entity',
            attributes: {
                complexity: 0.4,
                stability: 0.9,
                importance: 0.6,
                maturity: 0.7
            },
            relationships: []
        }
    ];
    const mockRelationships = [
        {
            sourceId: 'domain1',
            targetId: 'domain2',
            type: 'dependency',
            strength: 0.8
        },
        {
            sourceId: 'domain2',
            targetId: 'domain3',
            type: 'dependency',
            strength: 0.3
        },
        {
            sourceId: 'domain1',
            targetId: 'domain3',
            type: 'dependency',
            strength: 0.9
        }
    ];
    beforeEach(() => {
        analyzer = domainRelationshipAnalysis_1.DomainRelationshipAnalyzer.getInstance();
    });
    describe('analyzeRelationships', () => {
        it('identifies clusters correctly', async () => {
            const { clusters } = await analyzer.analyzeRelationships(mockDomains, mockRelationships);
            expect(clusters.length).toBeGreaterThan(0);
            const strongCluster = clusters.find(c => c.domains.includes('domain1'));
            expect(strongCluster).toBeDefined();
            expect(strongCluster?.domains).toContain('domain2');
        });
        it('calculates metrics correctly', async () => {
            const { metrics } = await analyzer.analyzeRelationships(mockDomains, mockRelationships);
            expect(metrics.overallCohesion).toBeGreaterThanOrEqual(0);
            expect(metrics.overallCohesion).toBeLessThanOrEqual(1);
            expect(metrics.overallCoupling).toBeGreaterThanOrEqual(0);
            expect(metrics.overallCoupling).toBeLessThanOrEqual(1);
            expect(metrics.relationshipDensity).toBeGreaterThan(0);
            expect(metrics.averageStrength).toBeGreaterThan(0);
        });
        it('generates meaningful recommendations', async () => {
            const { recommendations } = await analyzer.analyzeRelationships(mockDomains, mockRelationships);
            expect(recommendations.length).toBeGreaterThan(0);
            expect(recommendations[0]).toMatch(/Consider (reducing|strengthening)/);
        });
        it('handles empty relationships', async () => {
            const result = await analyzer.analyzeRelationships(mockDomains, []);
            expect(result.clusters).toHaveLength(0);
            expect(result.metrics.relationshipDensity).toBe(0);
            expect(result.recommendations.length).toBeGreaterThan(0);
        });
        it('calculates cluster metrics correctly', async () => {
            const { clusters } = await analyzer.analyzeRelationships(mockDomains, mockRelationships);
            clusters.forEach(cluster => {
                expect(cluster.cohesion).toBeGreaterThanOrEqual(0);
                expect(cluster.cohesion).toBeLessThanOrEqual(1);
                expect(cluster.coupling).toBeGreaterThanOrEqual(0);
                expect(cluster.coupling).toBeLessThanOrEqual(1);
            });
        });
    });
});
