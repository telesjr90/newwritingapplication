"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.monitoringService = void 0;
const performance_1 = require("./performance");
const errorTracking_1 = require("./errorTracking");
class MonitoringService {
    constructor() {
        this.isMonitoring = false;
        this.config = {
            sampleRate: 0.1, // 10% sampling
            errorThreshold: 10, // Alert after 10 errors
            performanceThreshold: {
                apiLatency: 1000, // 1 second
                renderTime: 100, // 100ms
                memoryUsage: 50 * 1024 * 1024 // 50MB
            }
        };
    }
    static getInstance() {
        if (!MonitoringService.instance) {
            MonitoringService.instance = new MonitoringService();
        }
        return MonitoringService.instance;
    }
    start() {
        if (this.isMonitoring)
            return;
        this.isMonitoring = true;
        this.monitoringInterval = setInterval(() => {
            this.checkMetrics();
        }, 60000); // Check every minute
    }
    stop() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
        }
        this.isMonitoring = false;
    }
    checkMetrics() {
        if (Math.random() > this.config.sampleRate)
            return;
        const perfMetrics = performance_1.performanceMonitor.getMetrics();
        const errorCount = errorTracking_1.errorTracker.getErrorCount();
        // Check performance thresholds
        if (perfMetrics.apiLatency > this.config.performanceThreshold.apiLatency) {
            this.reportIssue('High API Latency', {
                metric: 'apiLatency',
                value: perfMetrics.apiLatency,
                threshold: this.config.performanceThreshold.apiLatency
            });
        }
        if (perfMetrics.renderTime > this.config.performanceThreshold.renderTime) {
            this.reportIssue('Slow Render Time', {
                metric: 'renderTime',
                value: perfMetrics.renderTime,
                threshold: this.config.performanceThreshold.renderTime
            });
        }
        if (perfMetrics.memoryUsage > this.config.performanceThreshold.memoryUsage) {
            this.reportIssue('High Memory Usage', {
                metric: 'memoryUsage',
                value: perfMetrics.memoryUsage,
                threshold: this.config.performanceThreshold.memoryUsage
            });
        }
        // Check error threshold
        if (errorCount > this.config.errorThreshold) {
            this.reportIssue('High Error Rate', {
                metric: 'errorCount',
                value: errorCount,
                threshold: this.config.errorThreshold
            });
        }
    }
    reportIssue(title, details) {
        // In development, log to console
        if (process.env.NODE_ENV === 'development') {
            console.warn(`Monitoring Alert - ${title}:`, details);
            return;
        }
        // In production, send to monitoring service
        // Implementation would depend on the monitoring service being used
        console.log('Sending monitoring alert:', {
            title,
            details,
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV
        });
    }
    updateConfig(newConfig) {
        this.config = {
            ...this.config,
            ...newConfig,
            performanceThreshold: {
                ...this.config.performanceThreshold,
                ...newConfig.performanceThreshold
            }
        };
    }
    getConfig() {
        return { ...this.config };
    }
}
exports.monitoringService = MonitoringService.getInstance();
