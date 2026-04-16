"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainPatternDetection_1 = require("../../services/domainPatternDetection");
describe('DomainPatternDetector', () => {
    let detector;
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
            description: 'Test relationship'
        }
    ];
    beforeEach(() => {
        detector = domainPatternDetection_1.DomainPatternDetector.getInstance();
    });
    describe('Pattern Detection', () => {
        it('detects layered architecture patterns', async () => {
            const patterns = await detector.detectPatterns(mockDomains, mockRelationships);
            const layeredPattern = patterns.find(p => p.name === 'Layered Architecture');
            expect(layeredPattern).toBeDefined();
            expect(layeredPattern?.confidence).toBeGreaterThan(0);
            expect(layeredPattern?.type).toBe('architectural');
        });
        it('detects microservices patterns', async () => {
            const patterns = await detector.detectPatterns(mockDomains, mockRelationships);
            const microservicesPattern = patterns.find(p => p.name === 'Microservices Architecture');
            expect(microservicesPattern).toBeDefined();
            expect(microservicesPattern?.confidence).toBeGreaterThan(0);
            expect(microservicesPattern?.type).toBe('architectural');
        });
        it('detects aggregate patterns', async () => {
            const patterns = await detector.detectPatterns(mockDomains, mockRelationships);
            const aggregatePattern = patterns.find(p => p.name === 'Domain Aggregate');
            expect(aggregatePattern).toBeDefined();
            expect(aggregatePattern?.confidence).toBeGreaterThan(0);
            expect(aggregatePattern?.type).toBe('structural');
        });
        it('detects process flow patterns', async () => {
            const patterns = await detector.detectPatterns(mockDomains, mockRelationships);
            const flowPattern = patterns.find(p => p.name === 'Process Flow');
            expect(flowPattern).toBeDefined();
            expect(flowPattern?.confidence).toBeGreaterThan(0);
            expect(flowPattern?.type).toBe('behavioral');
        });
    });
    describe('Confidence Calculations', () => {
        it('calculates layer confidence correctly', () => {
            const layers = [['domain1'], ['domain2']];
            const confidence = detector['calculateLayerConfidence'](layers);
            expect(confidence).toBeGreaterThan(0);
            expect(confidence).toBeLessThanOrEqual(1);
        });
        it('calculates service confidence correctly', () => {
            const confidence = detector['calculateServiceConfidence'](mockDomains);
            expect(confidence).toBeGreaterThan(0);
            expect(confidence).toBeLessThanOrEqual(1);
        });
        it('calculates aggregate confidence correctly', () => {
            const aggregate = {
                root: mockDomains[0],
                members: [mockDomains[1]]
            };
            const confidence = detector['calculateAggregateConfidence'](aggregate);
            expect(confidence).toBeGreaterThan(0);
            expect(confidence).toBeLessThanOrEqual(1);
        });
        it('calculates flow confidence correctly', () => {
            const flow = {
                id: 'flow1',
                steps: mockDomains
            };
            const confidence = detector['calculateFlowConfidence'](flow);
            expect(confidence).toBeGreaterThan(0);
            expect(confidence).toBeLessThanOrEqual(1);
        });
    });
});
