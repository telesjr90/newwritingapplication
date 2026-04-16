"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const beliefSystemAnalyzer_1 = require("../beliefSystemAnalyzer");
describe('BeliefSystemAnalyzer', () => {
    let analyzer;
    let mockBeliefSystem;
    beforeEach(() => {
        analyzer = new beliefSystemAnalyzer_1.BeliefSystemAnalyzer();
        mockBeliefSystem = {
            id: 'test-system',
            nodes: [
                {
                    id: 'belief1',
                    content: 'Earth is round',
                    type: 'scientific',
                    strength: 0.9,
                    connections: ['belief2']
                },
                {
                    id: 'belief2',
                    content: 'Gravity exists',
                    type: 'scientific',
                    strength: 0.8,
                    connections: ['belief1', 'belief3']
                },
                {
                    id: 'belief3',
                    content: 'The Earth is flat',
                    type: 'pseudoscience',
                    strength: 0.6,
                    connections: ['belief2']
                }
            ]
        };
    });
    describe('analyzeBeliefSystem', () => {
        it('should return a valid analysis result', async () => {
            const result = await analyzer.analyzeBeliefSystem(mockBeliefSystem);
            expect(result).toHaveProperty('patterns');
            expect(result).toHaveProperty('metrics');
            expect(result).toHaveProperty('timestamp');
        });
        it('should detect contradictions between beliefs', async () => {
            const result = await analyzer.analyzeBeliefSystem(mockBeliefSystem);
            const contradictions = result.patterns.filter(p => p.id === 'contradiction');
            expect(contradictions.length).toBeGreaterThan(0);
        });
        it('should calculate system cohesion', async () => {
            const result = await analyzer.analyzeBeliefSystem(mockBeliefSystem);
            expect(result.metrics.cohesion).toBeGreaterThanOrEqual(0);
            expect(result.metrics.cohesion).toBeLessThanOrEqual(1);
        });
    });
    describe('findConfirmationBias', () => {
        it('should detect confirmation bias patterns', async () => {
            const result = await analyzer['findConfirmationBias'](mockBeliefSystem.nodes);
            expect(Array.isArray(result)).toBeTruthy();
        });
        it('should identify strongly connected belief clusters', async () => {
            const stronglyConnectedSystem = {
                ...mockBeliefSystem,
                nodes: [
                    {
                        id: 'belief1',
                        content: 'A supports B',
                        type: 'test',
                        strength: 0.9,
                        connections: ['belief2', 'belief3']
                    },
                    {
                        id: 'belief2',
                        content: 'B supports C',
                        type: 'test',
                        strength: 0.8,
                        connections: ['belief1', 'belief3']
                    },
                    {
                        id: 'belief3',
                        content: 'C supports A',
                        type: 'test',
                        strength: 0.7,
                        connections: ['belief1', 'belief2']
                    }
                ]
            };
            const result = await analyzer['findConfirmationBias'](stronglyConnectedSystem.nodes);
            expect(result.length).toBeGreaterThan(0);
        });
    });
});
