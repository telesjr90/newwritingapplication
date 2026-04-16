"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockBeliefSystemAnalyzer = void 0;
class MockBeliefSystemAnalyzer {
    constructor() {
        this.mockData = {
            hierarchy: {
                core: {
                    fundamentalBeliefs: [
                        { id: '1', content: 'Core Belief 1', strength: 0.8 }
                    ],
                    weight: 0.9,
                    stability: 0.7
                },
                supporting: {
                    beliefs: [
                        { id: '2', content: 'Supporting Belief 1', coreBeliefId: '1', strength: 0.6 }
                    ],
                    connections: [
                        { sourceId: '1', targetId: '2', strength: 0.7 }
                    ],
                    flexibility: 0.4
                }
            },
            networks: [{
                    nodes: [{ id: '1', type: 'core', content: 'Test Node', strength: 0.8 }],
                    edges: [{ source: '1', target: '2', strength: 0.5 }],
                    metrics: {
                        density: 0.5,
                        centrality: new Map([['1', 0.8]]),
                        stability: 0.7
                    }
                }],
            conflicts: [{
                    id: '1',
                    beliefs: ['1', '2'],
                    intensity: 0.8,
                    resolution: 'pending'
                }],
            values: {
                core: ['truth', 'justice'],
                hierarchy: ['primary', 'secondary'],
                alignment: {
                    beliefAlignment: 0.8,
                    behaviorAlignment: 0.7,
                    decisionAlignment: 0.9
                }
            }
        };
    }
    async analyzeBeliefSystem() {
        return Promise.resolve(this.mockData);
    }
    setMockData(data) {
        this.mockData = { ...this.mockData, ...data };
    }
}
exports.MockBeliefSystemAnalyzer = MockBeliefSystemAnalyzer;
