"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BeliefAnalysisSystem_1 = require("../../components/BeliefAnalysisSystem");
const BeliefGraph_1 = require("../../components/analysis/BeliefGraph");
const TestDataGenerator_1 = require("../utils/TestDataGenerator");
const TestEnvironment_1 = require("../utils/TestEnvironment");
describe('Belief Analysis System E2E Tests', () => {
    let system;
    let testData;
    beforeAll(async () => {
        await (0, TestEnvironment_1.setupTestEnvironment)();
        system = new BeliefAnalysisSystem_1.BeliefAnalysisSystem();
        testData = (0, TestDataGenerator_1.generateTestData)(100);
    });
    afterAll(async () => {
        await (0, TestEnvironment_1.cleanupTestEnvironment)();
    });
    describe('Complete Analysis Workflow', () => {
        it('should perform end-to-end belief analysis workflow', async () => {
            // Step 1: Data Loading
            await system.loadData(testData.beliefs, testData.relations);
            expect(system.getLoadedBeliefCount()).toBe(testData.beliefs.length);
            // Step 2: Initial Analysis
            const initialAnalysis = await system.performInitialAnalysis();
            expect(initialAnalysis.patterns).toBeDefined();
            expect(initialAnalysis.metrics).toBeDefined();
            // Step 3: Pattern Detection
            const patterns = await system.detectPatterns();
            expect(patterns.length).toBeGreaterThan(0);
            expect(patterns[0].confidence).toBeGreaterThan(0.5);
            // Step 4: Visualization
            const graph = await system.generateBeliefGraph();
            expect(graph.nodes.length).toBe(testData.beliefs.length);
            expect(graph.edges.length).toBe(testData.relations.length);
            // Step 5: Real-time Updates
            const newBelief = (0, TestDataGenerator_1.generateTestData)(1).beliefs[0];
            await system.addBelief(newBelief);
            expect(system.getLoadedBeliefCount()).toBe(testData.beliefs.length + 1);
            // Step 6: Analysis Results
            const results = await system.getAnalysisResults();
            expect(results.timestamp).toBeDefined();
            expect(results.insights.length).toBeGreaterThan(0);
        });
    });
    describe('User Interaction Flows', () => {
        it('should handle user interactions correctly', async () => {
            // Setup visualization
            const graph = new BeliefGraph_1.BeliefGraph();
            await graph.initialize(testData.beliefs, testData.relations);
            // Test node selection
            const selectedNode = testData.beliefs[0];
            await graph.selectNode(selectedNode.id);
            expect(graph.getSelectedNode()).toBe(selectedNode.id);
            // Test filtering
            await graph.applyFilter({ type: 'strength', threshold: 0.5 });
            const visibleNodes = graph.getVisibleNodes();
            expect(visibleNodes.length).toBeLessThan(testData.beliefs.length);
            // Test graph manipulation
            const newPosition = { x: 100, y: 100 };
            await graph.moveNode(selectedNode.id, newPosition);
            const updatedPosition = graph.getNodePosition(selectedNode.id);
            expect(updatedPosition).toEqual(newPosition);
        });
    });
    describe('Data Persistence', () => {
        it('should persist and recover analysis state', async () => {
            // Save state
            const initialState = await system.saveState();
            expect(initialState.id).toBeDefined();
            // Modify system
            await system.clearState();
            expect(system.getLoadedBeliefCount()).toBe(0);
            // Recover state
            await system.loadState(initialState.id);
            expect(system.getLoadedBeliefCount()).toBe(testData.beliefs.length);
        });
    });
    describe('Error Recovery', () => {
        it('should handle and recover from errors gracefully', async () => {
            // Simulate network error
            await system.simulateNetworkError();
            expect(system.getErrorState()).toBeDefined();
            // Test recovery
            await system.recover();
            expect(system.getErrorState()).toBeNull();
            // Verify system state
            const beliefs = await system.getBeliefs();
            expect(beliefs.length).toBe(testData.beliefs.length);
        });
    });
    describe('Performance Monitoring', () => {
        it('should monitor and report system performance', async () => {
            const monitor = system.getPerformanceMonitor();
            // Perform intensive operation
            await system.performBatchAnalysis(testData.beliefs);
            // Check metrics
            const metrics = monitor.getMetrics();
            expect(metrics.responseTime).toBeDefined();
            expect(metrics.memoryUsage).toBeDefined();
            expect(metrics.operationsPerSecond).toBeGreaterThan(0);
        });
    });
    describe('Integration Points', () => {
        it('should integrate with external systems', async () => {
            // Test data export
            const exportedData = await system.exportAnalysis('json');
            expect(exportedData).toBeDefined();
            // Test external API integration
            const apiResponse = await system.syncWithExternalSystem();
            expect(apiResponse.status).toBe('success');
            // Test notification system
            const notification = await system.testNotification();
            expect(notification.delivered).toBe(true);
        });
    });
});
