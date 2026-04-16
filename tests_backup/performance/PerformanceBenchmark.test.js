"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BeliefAnalysisSystem_1 = require("../../components/BeliefAnalysisSystem");
const PerformanceMonitor_1 = require("../../utils/performance/PerformanceMonitor");
const ResourceOptimizer_1 = require("../../utils/performance/ResourceOptimizer");
const CacheManager_1 = require("../../utils/performance/CacheManager");
describe('Performance Benchmarks', () => {
    let system;
    let performance;
    let resources;
    let cache;
    beforeEach(() => {
        performance = new PerformanceMonitor_1.PerformanceMonitor();
        resources = new ResourceOptimizer_1.ResourceOptimizer();
        cache = new CacheManager_1.CacheManager();
        system = new BeliefAnalysisSystem_1.BeliefAnalysisSystem({ performance, resources });
    });
    afterEach(() => {
        performance.dispose();
        resources.dispose();
        cache.dispose();
    });
    test('memory usage remains stable under load', async () => {
        const initialMemory = performance.getMetricSummary('memory');
        const largeDataset = generateLargeDataset(10000);
        await system.loadBeliefData(largeDataset);
        await system.analyzePatterns();
        const finalMemory = performance.getMetricSummary('memory');
        expect(finalMemory.current - initialMemory.current).toBeLessThan(200); // Max 200MB increase
    });
    test('graph rendering performance', async () => {
        const dataset = generateLargeDataset(5000);
        await system.loadBeliefData(dataset);
        const renderTimes = [];
        for (let i = 0; i < 10; i++) {
            const start = performance.now();
            await system.getGraphData();
            renderTimes.push(performance.now() - start);
        }
        const avgRenderTime = renderTimes.reduce((a, b) => a + b) / renderTimes.length;
        expect(avgRenderTime).toBeLessThan(100); // Max 100ms render time
    });
    test('cache hit ratio maintains efficiency', async () => {
        const dataset = generateLargeDataset(1000);
        await system.loadBeliefData(dataset);
        // Perform repeated operations to build cache
        for (let i = 0; i < 100; i++) {
            await system.getBeliefData();
            await system.analyzePatterns();
        }
        const cacheStats = cache.getStats();
        expect(cacheStats.hits / (cacheStats.hits + cacheStats.misses)).toBeGreaterThan(0.8); // 80% hit ratio
    });
    test('concurrent operation handling', async () => {
        const operations = Array.from({ length: 50 }, (_, i) => ({
            type: i % 2 === 0 ? 'read' : 'write',
            id: `belief-${i}`
        }));
        const startTime = performance.now();
        await Promise.all(operations.map(op => {
            if (op.type === 'read') {
                return system.getBeliefData();
            }
            else {
                return system.updateBelief(op.id, { confidence: Math.random() });
            }
        }));
        const totalTime = performance.now() - startTime;
        expect(totalTime).toBeLessThan(1000); // Max 1 second for 50 operations
    });
    test('resource optimization under memory pressure', async () => {
        const initialResources = resources.getResourceStats();
        // Simulate memory pressure
        for (let i = 0; i < 100; i++) {
            await resources.loadResource(`test-${i}.jpg`, 'image', {
                priority: Math.random()
            });
        }
        const finalResources = resources.getResourceStats();
        expect(finalResources.totalSize).toBeLessThan(resources.config.cacheSize);
        expect(finalResources.errors).toBe(0);
    });
    test('pattern analysis scaling', async () => {
        const datasets = [100, 500, 1000, 5000].map(size => generateLargeDataset(size));
        const times = [];
        for (const dataset of datasets) {
            const start = performance.now();
            await system.loadBeliefData(dataset);
            await system.analyzePatterns();
            times.push(performance.now() - start);
        }
        // Verify sub-linear scaling (O(n log n) or better)
        for (let i = 1; i < times.length; i++) {
            const scaleFactor = times[i] / times[i - 1];
            const datasetRatio = datasets[i].beliefs.length / datasets[i - 1].beliefs.length;
            expect(scaleFactor).toBeLessThan(datasetRatio * Math.log2(datasetRatio));
        }
    });
    function generateLargeDataset(size) {
        return {
            beliefs: Array.from({ length: size }, (_, i) => ({
                id: `belief-${i}`,
                content: `Test belief ${i}`,
                confidence: Math.random()
            })),
            relations: Array.from({ length: size * 2 }, () => ({
                source: `belief-${Math.floor(Math.random() * size)}`,
                target: `belief-${Math.floor(Math.random() * size)}`,
                strength: Math.random()
            }))
        };
    }
});
