"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const advancedDomainAnalysis_1 = require("../../services/advancedDomainAnalysis");
describe('AdvancedDomainAnalyzer', () => {
    let analyzer;
    const mockDomains = [
        {
            id: 'domain1',
            name: 'Domain 1',
            type: 'entity',
            attributes: {
                complexity: 0.8,
                stability: 0.7,
                importance: 0.9,
                maturity: 0.6
            },
            relationships: []
        },
        {
            id: 'domain2',
            name: 'Domain 2',
            type: 'process',
            attributes: {
                complexity: 0.9,
                stability: 0.5,
                importance: 0.8,
                maturity: 0.7
            },
            relationships: []
        },
        {
            id: 'domain3',
            name: 'Domain 3',
            type: 'entity',
            attributes: {
                complexity: 0.6,
                stability: 0.8,
                importance: 0.7,
                maturity: 0.8
            },
            relationships: []
        }
    ];
    const mockRelationships = [
        {
            sourceId: 'domain1',
            targetId: 'domain2',
            type: 'dependency',
            strength: 0.9,
            description: 'Strong dependency'
        },
        {
            sourceId: 'domain2',
            targetId: 'domain3',
            type: 'dependency',
            strength: 0.8,
            description: 'Another dependency'
        },
        {
            sourceId: 'domain3',
            targetId: 'domain1',
            type: 'dependency',
            strength: 0.7,
            description: 'Cyclic dependency'
        }
    ];
    const mockPatterns = [
        {
            id: 'pattern1',
            name: 'Layered Architecture',
            type: 'architectural',
            confidence: 0.8,
            affectedNodes: ['domain1', 'domain2'],
            description: 'Clear layering pattern'
        }
    ];
    beforeEach(() => {
        analyzer = advancedDomainAnalysis_1.AdvancedDomainAnalyzer.getInstance();
    });
    describe('Pattern Evolution Analysis', () => {
        it('analyzes pattern evolution trends', async () => {
            const result = await analyzer.analyzePatternEvolution(mockDomains, mockRelationships, mockPatterns);
            expect(result.trends).toBeDefined();
            expect(result.trends.length).toBe(mockPatterns.length);
            expect(result.recommendations).toBeDefined();
            expect(Array.isArray(result.recommendations)).toBe(true);
        });
        it('generates meaningful recommendations', async () => {
            const result = await analyzer.analyzePatternEvolution(mockDomains, mockRelationships, mockPatterns);
            expect(result.recommendations.length).toBeGreaterThan(0);
            expect(result.recommendations[0]).toContain(mockPatterns[0].name);
        });
    });
    describe('Anti-Pattern Detection', () => {
        it('detects cyclic dependencies', async () => {
            const antiPatterns = await analyzer.detectAntiPatterns(mockDomains, mockRelationships);
            const cyclicPattern = antiPatterns.find(p => p.type === 'cyclic-dependency');
            expect(cyclicPattern).toBeDefined();
            expect(cyclicPattern?.severity).toBe('high');
            expect(cyclicPattern?.affectedNodes).toContain('domain1');
        });
        it('detects god domains', async () => {
            const complexDomain = {
                ...mockDomains[0],
                attributes: { ...mockDomains[0].attributes, complexity: 0.9 }
            };
            const manyRelationships = Array.from({ length: 12 }, (_, i) => ({
                sourceId: complexDomain.id,
                targetId: `target${i}`,
                type: 'dependency',
                strength: 0.5
            }));
            const antiPatterns = await analyzer.detectAntiPatterns([complexDomain], manyRelationships);
            const godDomainPattern = antiPatterns.find(p => p.type === 'god-domain');
            expect(godDomainPattern).toBeDefined();
            expect(godDomainPattern?.severity).toBe('high');
        });
        it('detects feature envy', async () => {
            const envyRelationships = Array.from({ length: 8 }, () => ({
                sourceId: 'domain1',
                targetId: 'domain2',
                type: 'dependency',
                strength: 0.9
            }));
            const antiPatterns = await analyzer.detectAntiPatterns(mockDomains, envyRelationships);
            const featureEnvyPattern = antiPatterns.find(p => p.type === 'feature-envy');
            expect(featureEnvyPattern).toBeDefined();
            expect(featureEnvyPattern?.severity).toBe('medium');
        });
    });
});
