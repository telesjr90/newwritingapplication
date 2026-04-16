"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceTestSuite = void 0;
const RealTimeAnalyzer_1 = require("../../utils/analysis/RealTimeAnalyzer");
const TimeSeriesAnalyzer_1 = require("../../utils/analysis/TimeSeriesAnalyzer");
const TopicModelingAnalyzer_1 = require("../../utils/analysis/TopicModelingAnalyzer");
const ImpactHeatmapAnalyzer_1 = require("../../utils/analysis/ImpactHeatmapAnalyzer");
const TestDataGenerator_1 = require("./TestDataGenerator");
const BaselineMetricsCollector_1 = require("./BaselineMetricsCollector");
class PerformanceTestSuite {
    constructor() {
        this.metrics = new Map();
        this.thresholds = {
            maxLatency: 100, // ms
            maxMemory: 512 * 1024 * 1024, // 512MB
            minThroughput: 1000, // ops/sec
            maxCpuUsage: 80 // percentage
        };
        this.dataGenerator = new TestDataGenerator_1.TestDataGenerator();
        this.baselineCollector = new BaselineMetricsCollector_1.BaselineMetricsCollector();
    }
    async runPerformanceTests() {
        console.log('Starting Performance Test Suite...');
        // Test each major component
        await this.testRealTimeAnalysis();
        await this.testTimeSeriesAnalysis();
        await this.testTopicModeling();
        await this.testHeatmapGeneration();
        await this.testSystemIntegration();
        this.generateReport();
        return this.metrics;
    }
    async testRealTimeAnalysis() {
        const analyzer = new RealTimeAnalyzer_1.RealTimeAnalyzer();
        const scenario = this.generateRealTimeScenario();
        console.log('Testing Real-time Analysis Performance...');
        const metrics = await this.measurePerformance('RealTimeAnalysis', async () => {
            for (const operation of scenario.operations) {
                await this.executeOperation(analyzer, operation);
            }
        });
        this.metrics.set('RealTimeAnalysis', [metrics]);
    }
    async testTimeSeriesAnalysis() {
        const analyzer = new TimeSeriesAnalyzer_1.TimeSeriesAnalyzer();
        const timePoints = this.generateTimeSeriesData();
        console.log('Testing Time-series Analysis Performance...');
        const metrics = await this.measurePerformance('TimeSeriesAnalysis', async () => {
            await analyzer.analyzeEvolution(timePoints, timePoints[timePoints.length - 1].beliefs, timePoints[timePoints.length - 1].relations);
        });
        this.metrics.set('TimeSeriesAnalysis', [metrics]);
    }
    async testTopicModeling() {
        const analyzer = new TopicModelingAnalyzer_1.TopicModelingAnalyzer();
        const { beliefs, relations } = this.generateTopicModelingData();
        console.log('Testing Topic Modeling Performance...');
        const metrics = await this.measurePerformance('TopicModeling', async () => {
            await analyzer.analyzeTopics(beliefs, relations);
        });
        this.metrics.set('TopicModeling', [metrics]);
    }
    async testHeatmapGeneration() {
        const analyzer = new ImpactHeatmapAnalyzer_1.ImpactHeatmapAnalyzer();
        const { beliefs, relations, dimensions } = this.generateHeatmapData();
        console.log('Testing Heatmap Generation Performance...');
        const metrics = await this.measurePerformance('HeatmapGeneration', async () => {
            await analyzer.generateHeatmap(beliefs, relations, dimensions);
        });
        this.metrics.set('HeatmapGeneration', [metrics]);
    }
    async testSystemIntegration() {
        console.log('Testing System Integration Performance...');
        const metrics = await this.measurePerformance('SystemIntegration', async () => {
            await this.runIntegrationScenario();
        });
        this.metrics.set('SystemIntegration', [metrics]);
    }
    async measurePerformance(testName, testFn) {
        const metrics = await this.collectMetrics(testFn);
        // Collect and analyze baseline metrics
        await this.baselineCollector.collectBaselineMetrics(testName, metrics);
        const trend = await this.baselineCollector.analyzePerformanceTrend(testName, metrics);
        console.log(`\nPerformance Trend for ${testName}:`);
        console.log(`Status: ${trend.status}`);
        trend.details.forEach(detail => console.log(`  ${detail}`));
        return metrics;
    }
    generateReport() {
        console.log('\nPerformance Test Results:');
        for (const [testName, testMetrics] of this.metrics.entries()) {
            console.log(`\n${testName}:`);
            const averageMetrics = this.calculateAverageMetrics(testMetrics);
            console.log(`  Execution Time: ${averageMetrics.executionTime.toFixed(2)}ms`);
            console.log(`  Memory Usage: ${(averageMetrics.memoryUsage / 1024 / 1024).toFixed(2)}MB`);
            console.log(`  CPU Usage: ${averageMetrics.cpuUsage.toFixed(2)}%`);
            console.log(`  Throughput: ${averageMetrics.throughput.toFixed(2)} ops/sec`);
            console.log(`  Latency: ${averageMetrics.latency.toFixed(2)}ms`);
            this.validateMetrics(testName, averageMetrics);
        }
    }
    // Helper methods
    async getCpuUsage() {
        // Implement CPU usage measurement
        return 0;
    }
    calculateThroughput(executionTime) {
        return 1000 / executionTime; // operations per second
    }
    calculateLatency(executionTime) {
        return executionTime; // milliseconds
    }
    calculateAverageMetrics(metrics) {
        return {
            executionTime: this.average(metrics.map(m => m.executionTime)),
            memoryUsage: this.average(metrics.map(m => m.memoryUsage)),
            cpuUsage: this.average(metrics.map(m => m.cpuUsage)),
            throughput: this.average(metrics.map(m => m.throughput)),
            latency: this.average(metrics.map(m => m.latency))
        };
    }
    average(values) {
        return values.reduce((a, b) => a + b, 0) / values.length;
    }
    validateMetrics(testName, metrics) {
        if (metrics.latency > this.thresholds.maxLatency) {
            console.warn(`⚠️ ${testName}: Latency exceeds threshold`);
        }
        if (metrics.memoryUsage > this.thresholds.maxMemory) {
            console.warn(`⚠️ ${testName}: Memory usage exceeds threshold`);
        }
        if (metrics.throughput < this.thresholds.minThroughput) {
            console.warn(`⚠️ ${testName}: Throughput below threshold`);
        }
        if (metrics.cpuUsage > this.thresholds.maxCpuUsage) {
            console.warn(`⚠️ ${testName}: CPU usage exceeds threshold`);
        }
    }
    // Test data generators
    generateRealTimeScenario() {
        const { beliefs, relations, operations } = this.dataGenerator.generateRealTimeScenario(1000, 500);
        return {
            name: 'RealTimeTest',
            beliefs,
            relations,
            operations
        };
    }
    generateTimeSeriesData() {
        return this.dataGenerator.generateTimeSeriesData(30, 1000); // 30 days of data with 1000 beliefs
    }
    generateTopicModelingData() {
        const beliefs = this.dataGenerator.generateBeliefs(2000);
        const relations = this.dataGenerator.generateRelations(beliefs, 0.2);
        return { beliefs, relations };
    }
    generateHeatmapData() {
        const beliefs = this.dataGenerator.generateBeliefs(1500);
        const relations = this.dataGenerator.generateRelations(beliefs, 0.25);
        return {
            beliefs,
            relations,
            dimensions: {
                x: {
                    name: 'Belief Strength',
                    range: [0, 1],
                    labels: ['Weak', 'Medium', 'Strong'],
                    scale: 'LINEAR'
                },
                y: {
                    name: 'Impact',
                    range: [0, 1],
                    labels: ['Low', 'Medium', 'High'],
                    scale: 'LINEAR'
                }
            }
        };
    }
    async runIntegrationScenario() {
        // Implement integration test scenario
    }
    async executeOperation(analyzer, operation) {
        // Implement operation execution
    }
}
exports.PerformanceTestSuite = PerformanceTestSuite;
