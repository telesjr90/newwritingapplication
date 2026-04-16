"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BeliefAnalysisSystem_1 = require("../../components/BeliefAnalysisSystem");
const PerformanceMonitor_1 = require("../../utils/performance/PerformanceMonitor");
const SecurityContext_1 = require("../../utils/security/SecurityContext");
const ResourceOptimizer_1 = require("../../utils/performance/ResourceOptimizer");
describe('BeliefAnalysisSystem', () => {
    let system;
    let performance;
    let security;
    let resources;
    beforeEach(() => {
        performance = new PerformanceMonitor_1.PerformanceMonitor();
        security = new SecurityContext_1.SecurityContext();
        resources = new ResourceOptimizer_1.ResourceOptimizer();
        system = new BeliefAnalysisSystem_1.BeliefAnalysisSystem({
            performance,
            security,
            resources
        });
    });
    afterEach(() => {
        system.dispose();
    });
    test('initializes successfully', () => {
        expect(system).toBeDefined();
    });
    test('loads belief data', async () => {
        const testData = {
            beliefs: [
                {
                    id: 'b1',
                    type: 'core',
                    strength: 0.9,
                    context: { domain: 'science', confidence: 0.8 }
                }
            ],
            relations: []
        };
        await system.loadBeliefData(testData);
        const result = await system.analyze(testData.beliefs, testData.relations);
        expect(result).toBeDefined();
    });
});
