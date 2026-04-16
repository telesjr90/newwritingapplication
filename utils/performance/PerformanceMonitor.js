"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceMonitor = void 0;
class PerformanceMonitor {
    constructor(config = {}) {
        this.monitorInterval = null;
        this.config = {
            sampleInterval: 1000, // 1 second
            retentionPeriod: 3600000, // 1 hour
            alertThresholds: {
                cpu: 80, // 80% utilization
                memory: 90, // 90% usage
                fps: 30, // minimum 30 FPS
                latency: 100 // 100ms threshold
            },
            enableRealTimeMetrics: true,
            ...config
        };
        this.metrics = new Map();
        this.observers = new Set();
        this.initialize();
    }
    initialize() {
        if (this.config.enableRealTimeMetrics) {
            this.startMonitoring();
        }
    }
    startMonitoring() {
        this.monitorInterval = setInterval(() => {
            this.collectMetrics();
        }, this.config.sampleInterval);
    }
    async collectMetrics() {
        // Collect CPU metrics
        const cpuMetric = await this.measureCPU();
        this.recordMetric('cpu', cpuMetric);
        // Collect memory metrics
        const memoryMetric = await this.measureMemory();
        this.recordMetric('memory', memoryMetric);
        // Collect FPS metrics
        const fpsMetric = await this.measureFPS();
        this.recordMetric('fps', fpsMetric);
        // Collect latency metrics
        const latencyMetric = await this.measureLatency();
        this.recordMetric('latency', latencyMetric);
        // Check thresholds and notify observers
        this.checkThresholds();
    }
    recordMetric(type, value, metadata) {
        const metric = {
            timestamp: Date.now(),
            type,
            value,
            metadata
        };
        if (!this.metrics.has(type)) {
            this.metrics.set(type, []);
        }
        const metrics = this.metrics.get(type);
        metrics.push(metric);
        // Clean up old metrics
        const cutoff = Date.now() - this.config.retentionPeriod;
        while (metrics.length > 0 && metrics[0].timestamp < cutoff) {
            metrics.shift();
        }
        // Notify observers
        this.notifyObservers(metric);
    }
    async measureCPU() {
        if (performance.now) {
            const startTime = performance.now();
            const startCPU = await this.getCPUUsage();
            await new Promise(resolve => setTimeout(resolve, 100));
            const endTime = performance.now();
            const endCPU = await this.getCPUUsage();
            return ((endCPU - startCPU) / (endTime - startTime)) * 100;
        }
        return 0;
    }
    async measureMemory() {
        if (performance.memory) {
            return (performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit) * 100;
        }
        return 0;
    }
    async measureFPS() {
        return new Promise(resolve => {
            requestAnimationFrame(t1 => {
                requestAnimationFrame(t2 => {
                    resolve(1000 / (t2 - t1));
                });
            });
        });
    }
    async measureLatency() {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 0));
        return performance.now() - start;
    }
    async getCPUUsage() {
        // Implementation would depend on platform/environment
        return 0;
    }
    checkThresholds() {
        const thresholds = this.config.alertThresholds;
        for (const [type, metrics] of this.metrics) {
            if (metrics.length === 0)
                continue;
            const latest = metrics[metrics.length - 1];
            const threshold = thresholds[type];
            if (threshold !== undefined) {
                if ((type === 'fps' && latest.value < threshold) ||
                    (type !== 'fps' && latest.value > threshold)) {
                    this.notifyThresholdExceeded(type, latest.value, threshold);
                }
            }
        }
    }
    notifyThresholdExceeded(type, value, threshold) {
        const metric = {
            timestamp: Date.now(),
            type: 'custom',
            value,
            metadata: {
                alert: true,
                metricType: type,
                threshold,
                message: `${type} threshold exceeded: ${value} (threshold: ${threshold})`
            }
        };
        this.notifyObservers(metric);
    }
    notifyObservers(metric) {
        this.observers.forEach(observer => {
            try {
                observer(metric);
            }
            catch (error) {
                console.error('Error in performance metric observer:', error);
            }
        });
    }
    subscribe(observer) {
        this.observers.add(observer);
        return () => this.observers.delete(observer);
    }
    getMetrics(type, timeRange) {
        const metrics = this.metrics.get(type) || [];
        if (!timeRange)
            return [...metrics];
        return metrics.filter(m => m.timestamp >= timeRange.start && m.timestamp <= timeRange.end);
    }
    getMetricSummary(type) {
        const metrics = this.metrics.get(type) || [];
        if (metrics.length === 0) {
            return {
                min: 0,
                max: 0,
                avg: 0,
                p95: 0,
                current: 0,
                trend: 'stable'
            };
        }
        const values = metrics.map(m => m.value);
        const sorted = [...values].sort((a, b) => a - b);
        const p95Index = Math.floor(sorted.length * 0.95);
        return {
            min: Math.min(...values),
            max: Math.max(...values),
            avg: values.reduce((a, b) => a + b) / values.length,
            p95: sorted[p95Index],
            current: values[values.length - 1],
            trend: this.calculateTrend(values)
        };
    }
    calculateTrend(values) {
        if (values.length < 2)
            return 'stable';
        const recentValues = values.slice(-10);
        const firstHalf = recentValues.slice(0, Math.floor(recentValues.length / 2));
        const secondHalf = recentValues.slice(Math.floor(recentValues.length / 2));
        const firstAvg = firstHalf.reduce((a, b) => a + b) / firstHalf.length;
        const secondAvg = secondHalf.reduce((a, b) => a + b) / secondHalf.length;
        const difference = secondAvg - firstAvg;
        const threshold = 0.1 * firstAvg; // 10% change threshold
        if (Math.abs(difference) < threshold)
            return 'stable';
        return difference > 0 ? 'increasing' : 'decreasing';
    }
    dispose() {
        if (this.monitorInterval) {
            clearInterval(this.monitorInterval);
            this.monitorInterval = null;
        }
        this.metrics.clear();
        this.observers.clear();
    }
}
exports.PerformanceMonitor = PerformanceMonitor;
