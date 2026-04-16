"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainStabilityAnalysis_1 = require("../../services/domainStabilityAnalysis");
describe('DomainStabilityAnalyzer', () => {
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
                maturity: 0.9
            },
            relationships: []
        },
        {
            id: 'domain2',
            name: 'Domain 2',
            type: 'process',
            attributes: {
                complexity: 0.6,
                stability: 0.4,
                importance: 0.8,
                maturity: 0.3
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
            targetId: 'domain1',
            type: 'dependency',
            strength: 0.6
        }
    ];
    beforeEach(() => {
        analyzer = domainStabilityAnalysis_1.DomainStabilityAnalyzer.getInstance();
    });
    describe('analyzeStability', () => {
        it('calculates domain scores correctly', async () => {
            const { domainScores } = await analyzer.analyzeStability(mockDomains, mockRelationships);
            expect(domainScores).toHaveLength(mockDomains.length);
            domainScores.forEach(score => {
                expect(score.stability).toBeGreaterThanOrEqual(0);
                expect(score.stability).toBeLessThanOrEqual(1);
                expect(score.volatility).toBeGreaterThanOrEqual(0);
                expect(score.volatility).toBeLessThanOrEqual(1);
                expect(score.dependencyRisk).toBeGreaterThanOrEqual(0);
            });
        });
        it('identifies critical domains', async () => {
            const { systemMetrics } = await analyzer.analyzeStability(mockDomains, mockRelationships);
            expect(systemMetrics.criticalDomains).toBeDefined();
            expect(Array.isArray(systemMetrics.criticalDomains)).toBe(true);
            expect(systemMetrics.criticalDomains).toContain('domain2'); // Due to low stability
        });
        it('calculates system metrics correctly', async () => {
            const { systemMetrics } = await analyzer.analyzeStability(mockDomains, mockRelationships);
            expect(systemMetrics.overallStability).toBeGreaterThanOrEqual(0);
            expect(systemMetrics.overallStability).toBeLessThanOrEqual(1);
            expect(systemMetrics.riskScore).toBeGreaterThanOrEqual(0);
            expect(systemMetrics.riskScore).toBeLessThanOrEqual(1);
        });
        it('generates meaningful recommendations', async () => {
            const { recommendations } = await analyzer.analyzeStability(mockDomains, mockRelationships);
            expect(recommendations.length).toBeGreaterThan(0);
            expect(recommendations[0]).toMatch(/stability|risk|dependencies/i);
        });
        it('handles domains with no relationships', async () => {
            const result = await analyzer.analyzeStability(mockDomains, []);
            expect(result.domainScores).toHaveLength(mockDomains.length);
            expect(result.systemMetrics.overallStability).toBeGreaterThan(0);
            expect(result.recommendations.length).toBeGreaterThan(0);
        });
        it('calculates volatility correctly', async () => {
            const { domainScores } = await analyzer.analyzeStability(mockDomains, mockRelationships);
            const domain1Score = domainScores.find(s => s.domainId === 'domain1');
            const domain2Score = domainScores.find(s => s.domainId === 'domain2');
            expect(domain1Score?.volatility).toBeLessThan(domain2Score?.volatility);
        });
    });
});
