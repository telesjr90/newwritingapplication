"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainPatternDetection_1 = require("../../services/domainPatternDetection");
const domainRelationshipAnalysis_1 = require("../../services/domainRelationshipAnalysis");
const domainStabilityAnalysis_1 = require("../../services/domainStabilityAnalysis");
describe('Domain Analysis Integration', () => {
    let patternDetector;
    let relationshipAnalyzer;
    let stabilityAnalyzer;
    const testDomains = [
        {
            id: 'core',
            name: 'Core Domain',
            type: 'entity',
            attributes: {
                complexity: 0.8,
                stability: 0.9,
                importance: 0.9,
                maturity: 0.8
            },
            relationships: []
        },
        {
            id: 'support1',
            name: 'Support Domain 1',
            type: 'process',
            attributes: {
                complexity: 0.5,
                stability: 0.7,
                importance: 0.6,
                maturity: 0.7
            },
            relationships: []
        },
        {
            id: 'support2',
            name: 'Support Domain 2',
            type: 'process',
            attributes: {
                complexity: 0.4,
                stability: 0.6,
                importance: 0.5,
                maturity: 0.6
            },
            relationships: []
        }
    ];
    const testRelationships = [
        {
            sourceId: 'support1',
            targetId: 'core',
            type: 'dependency',
            strength: 0.8
        },
        {
            sourceId: 'support2',
            targetId: 'core',
            type: 'dependency',
            strength: 0.7
        },
        {
            sourceId: 'support1',
            targetId: 'support2',
            type: 'dependency',
            strength: 0.5
        }
    ];
    beforeEach(() => {
        patternDetector = domainPatternDetection_1.DomainPatternDetector.getInstance();
        relationshipAnalyzer = domainRelationshipAnalysis_1.DomainRelationshipAnalyzer.getInstance();
        stabilityAnalyzer = domainStabilityAnalysis_1.DomainStabilityAnalyzer.getInstance();
    });
    describe('Cross-Service Analysis', () => {
        it('detects patterns and analyzes their stability', async () => {
            const patterns = await patternDetector.detectPatterns(testDomains, testRelationships);
            const stability = await stabilityAnalyzer.analyzeStability(testDomains, testRelationships);
            // Verify pattern detection identifies core domain
            const corePattern = patterns.find(p => p.affectedNodes.includes('core'));
            expect(corePattern).toBeDefined();
            expect(corePattern?.confidence).toBeGreaterThan(0.7);
            // Verify stability analysis matches pattern confidence
            const coreStability = stability.domainScores.find(s => s.domainId === 'core');
            expect(coreStability?.stability).toBeGreaterThan(0.7);
        });
        it('correlates relationship analysis with stability metrics', async () => {
            const relationships = await relationshipAnalyzer.analyzeRelationships(testDomains, testRelationships);
            const stability = await stabilityAnalyzer.analyzeStability(testDomains, testRelationships);
            // Verify high coupling correlates with lower stability
            relationships.clusters.forEach(cluster => {
                if (cluster.coupling > 0.7) {
                    const domainIds = cluster.domains;
                    const domainStabilities = stability.domainScores.filter(s => domainIds.includes(s.domainId));
                    const avgStability = domainStabilities.reduce((sum, score) => sum + score.stability, 0) / domainStabilities.length;
                    expect(avgStability).toBeLessThan(0.8);
                }
            });
        });
        it('generates consistent recommendations across services', async () => {
            const [patterns, relationships, stability] = await Promise.all([
                patternDetector.detectPatterns(testDomains, testRelationships),
                relationshipAnalyzer.analyzeRelationships(testDomains, testRelationships),
                stabilityAnalyzer.analyzeStability(testDomains, testRelationships)
            ]);
            const allRecommendations = [
                ...patterns.map(p => p.recommendations || []).flat(),
                ...relationships.recommendations,
                ...stability.recommendations
            ];
            // Verify recommendations are not contradictory
            const hasContradictions = allRecommendations.some(rec1 => allRecommendations.some(rec2 => rec1 !== rec2 &&
                rec1.toLowerCase().includes('increase') &&
                rec2.toLowerCase().includes('decrease') &&
                rec1.toLowerCase().split(' ').slice(1).join(' ') ===
                    rec2.toLowerCase().split(' ').slice(1).join(' ')));
            expect(hasContradictions).toBe(false);
        });
    });
});
