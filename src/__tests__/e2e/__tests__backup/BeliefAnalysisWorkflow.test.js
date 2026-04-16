"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BeliefAnalysisSystem_1 = require("../../components/BeliefAnalysisSystem");
const SecurityContext_1 = require("../../utils/security/SecurityContext");
const PerformanceMonitor_1 = require("../../utils/performance/PerformanceMonitor");
const ResourceOptimizer_1 = require("../../utils/performance/ResourceOptimizer");
describe('Belief Analysis System E2E', () => {
    let system;
    let security;
    let performance;
    let resources;
    beforeAll(async () => {
        // Initialize core components
        security = new SecurityContext_1.SecurityContext();
        performance = new PerformanceMonitor_1.PerformanceMonitor();
        resources = new ResourceOptimizer_1.ResourceOptimizer();
        // Set up system with all components
        system = new BeliefAnalysisSystem_1.BeliefAnalysisSystem({
            security,
            performance,
            resources
        });
        // Start performance monitoring
        performance.subscribe(metric => {
            if (metric.type === 'memory' && metric.value > 90) {
                console.warn('High memory usage detected');
            }
        });
    });
    afterAll(() => {
        security.dispose();
        performance.dispose();
        resources.dispose();
    });
    test('complete belief analysis workflow', async () => {
        // 1. User Authentication
        const token = await security.createSession('test-user');
        expect(token).toBeTruthy();
        // 2. Load Initial Data
        const sampleData = {
            beliefs: [
                { id: 'b1', content: 'Core belief 1', confidence: 0.8 },
                { id: 'b2', content: 'Core belief 2', confidence: 0.9 },
                { id: 'b3', content: 'Related belief', confidence: 0.7 }
            ],
            relations: [
                { source: 'b1', target: 'b3', strength: 0.6 },
                { source: 'b2', target: 'b3', strength: 0.7 }
            ]
        };
        await system.loadBeliefData(sampleData);
        const loadedData = await system.getBeliefData();
        expect(loadedData.beliefs.length).toBe(3);
        expect(loadedData.relations.length).toBe(2);
        // 3. Pattern Analysis
        const patterns = await system.analyzePatterns();
        expect(patterns).toBeTruthy();
        expect(patterns.some(p => p.confidence > 0.7)).toBe(true);
        // 4. Hierarchy Detection
        const hierarchy = await system.identifyHierarchy();
        expect(hierarchy.rootNodes).toContain('b1');
        expect(hierarchy.rootNodes).toContain('b2');
        // 5. Dissonance Detection
        const dissonance = await system.detectDissonance();
        expect(Array.isArray(dissonance)).toBe(true);
        // 6. Real-time Updates
        const updatePromise = new Promise(resolve => {
            system.onBeliefUpdate(update => {
                expect(update.type).toBe('modification');
                resolve(true);
            });
        });
        await system.updateBelief('b1', { confidence: 0.85 });
        await updatePromise;
        // 7. Performance Checks
        const metrics = performance.getMetrics('cpu');
        expect(metrics.length).toBeGreaterThan(0);
        const resourceStats = resources.getResourceStats();
        expect(resourceStats.errors).toBe(0);
        // 8. Security Validation
        const isValid = await security.validateSession(token);
        expect(isValid).toBe('test-user');
        // 9. Graph Visualization
        const graphData = await system.getGraphData();
        expect(graphData.nodes.length).toBe(3);
        expect(graphData.edges.length).toBe(2);
        // 10. Cache Verification
        const cachedData = await system.getCachedBeliefData();
        expect(cachedData).toEqual(loadedData);
    });
    test('handles system stress conditions', async () => {
        // Generate large dataset
        const largeData = {
            beliefs: Array.from({ length: 1000 }, (_, i) => ({
                id: `belief-${i}`,
                content: `Test belief ${i}`,
                confidence: Math.random()
            })),
            relations: Array.from({ length: 2000 }, (_, i) => ({
                source: `belief-${Math.floor(Math.random() * 1000)}`,
                target: `belief-${Math.floor(Math.random() * 1000)}`,
                strength: Math.random()
            }))
        };
        // Monitor performance during load
        const performancePromise = new Promise(resolve => {
            let highLoadCount = 0;
            performance.subscribe(metric => {
                if (metric.type === 'cpu' && metric.value > 80) {
                    highLoadCount++;
                    if (highLoadCount >= 3)
                        resolve(true);
                }
            });
        });
        // Load and analyze large dataset
        await system.loadBeliefData(largeData);
        await system.analyzePatterns();
        // Verify system handled the load
        const result = await performancePromise;
        expect(result).toBe(true);
        const resourceStats = resources.getResourceStats();
        expect(resourceStats.errors).toBe(0);
    });
    test('maintains security under load', async () => {
        const attempts = Array.from({ length: 100 }, (_, i) => security.createSession(`user-${i}`));
        const sessions = await Promise.all(attempts);
        expect(sessions.every(token => token)).toBe(true);
        // Verify rate limiting
        const rapidAttempts = Array.from({ length: 50 }, () => security.createSession('rapid-user'));
        await expect(Promise.all(rapidAttempts)).rejects.toThrow();
    });
});
