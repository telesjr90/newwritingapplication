"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthEndpoint = exports.metricsEndpoint = exports.monitoringConfig = void 0;
exports.monitoringConfig = {
    enabled: process.env.NODE_ENV !== 'test',
    logLevel: process.env.NODE_ENV === 'production' ? 'warning' : 'debug',
    maxEvents: 1000,
    metrics: {
        collectInterval: 5000, // 5 seconds
        retentionPeriod: 24 * 60 * 60 * 1000, // 24 hours
        alertThresholds: {
            memoryUsage: 0.8, // 80%
            processingTime: 10000, // 10 seconds
            errorRate: 0.05 // 5%
        }
    },
    exporters: {
        console: true,
        prometheus: false,
        elasticSearch: false
    }
};
exports.metricsEndpoint = '/metrics';
exports.healthEndpoint = '/health';
