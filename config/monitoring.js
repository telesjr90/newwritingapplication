"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alertingConfig = exports.monitoringEndpoints = exports.loggingConfig = exports.metricsConfig = void 0;
const monitoring_1 = require("../types/monitoring");
exports.metricsConfig = {
    // Performance metrics configuration
    performance: {
        sampleRate: 0.1, // Sample 10% of requests
        slowThreshold: 1000, // Mark requests over 1s as slow
        errorThreshold: 0.01, // Alert if error rate exceeds 1%
        memoryThreshold: 0.85, // Alert if memory usage exceeds 85%
    },
    // Resource metrics configuration
    resources: {
        cpuUsageThreshold: 0.8,
        memoryUsageThreshold: 0.85,
        diskUsageThreshold: 0.9,
        networkLatencyThreshold: 500,
    },
    // Application metrics configuration
    application: {
        requestTimeout: 30000,
        maxConcurrentRequests: 100,
        circuitBreakerThreshold: 0.5,
        retryAttempts: 3,
    }
};
exports.loggingConfig = {
    level: monitoring_1.LogLevel.INFO,
    format: 'json',
    timestamp: true,
    colorize: process.env.NODE_ENV === 'development',
    // Log file configuration
    files: {
        error: {
            filename: 'logs/error.log',
            level: monitoring_1.LogLevel.ERROR,
            maxSize: '10m',
            maxFiles: 5,
        },
        combined: {
            filename: 'logs/combined.log',
            maxSize: '10m',
            maxFiles: 5,
        },
    },
    // Alert thresholds
    alerts: {
        errorRate: 0.01,
        responseTime: 1000,
        memoryUsage: 0.85,
    }
};
exports.monitoringEndpoints = {
    metrics: '/metrics',
    health: '/health',
    readiness: '/ready',
    liveness: '/live',
};
exports.alertingConfig = {
    channels: {
        email: {
            enabled: true,
            recipients: process.env.ALERT_EMAIL_RECIPIENTS?.split(',') || [],
        },
        slack: {
            enabled: true,
            webhook: process.env.SLACK_WEBHOOK_URL,
            channel: '#monitoring-alerts',
        },
    },
    thresholds: {
        critical: {
            errorRate: 0.05,
            responseTime: 2000,
            memoryUsage: 0.9,
        },
        warning: {
            errorRate: 0.01,
            responseTime: 1000,
            memoryUsage: 0.8,
        },
    },
    cooldown: {
        critical: 300000, // 5 minutes
        warning: 900000, // 15 minutes
    }
};
