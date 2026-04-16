"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceMonitor = void 0;
class PerformanceMonitor {
    constructor() {
        this.metrics = new Map();
    }
    static getInstance() {
        if (!PerformanceMonitor.instance) {
            PerformanceMonitor.instance = new PerformanceMonitor();
        }
        return PerformanceMonitor.instance;
    }
    startMeasurement(key) {
        this.metrics.set(key, {
            startTime: performance.now(),
            endTime: null,
            duration: null
        });
    }
    endMeasurement(key) {
        const metric = this.metrics.get(key);
        if (!metric)
            throw new Error(`No measurement found for key: ${key}`);
        metric.endTime = performance.now();
        metric.duration = metric.endTime - metric.startTime;
        return metric.duration;
    }
    getMetrics() {
        return new Map(this.metrics);
    }
    clearMetrics() {
        this.metrics.clear();
    }
}
exports.PerformanceMonitor = PerformanceMonitor;
// Usage example
const monitor = PerformanceMonitor.getInstance();
monitor.startMeasurement('analysis');
// ... perform analysis
const duration = monitor.endMeasurement('analysis');
console.log(`Analysis took ${duration}ms`);
