"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMonitor = void 0;
const types_1 = require("./types");
const config_1 = require("../logging/config");
class ErrorMonitor {
    constructor() {
        this.metrics = new Map();
        this.maxStoredErrors = 100;
    }
    trackError(error) {
        const errorCode = error instanceof types_1.BaseError ? error.code : error.name;
        const currentMetrics = this.metrics.get(errorCode) || {
            count: 0,
            lastOccurrence: new Date(),
            occurrences: []
        };
        currentMetrics.count++;
        currentMetrics.lastOccurrence = new Date();
        // Store error occurrence
        currentMetrics.occurrences.push({
            timestamp: new Date(),
            error
        });
        // Maintain maximum stored errors
        if (currentMetrics.occurrences.length > this.maxStoredErrors) {
            currentMetrics.occurrences.shift();
        }
        this.metrics.set(errorCode, currentMetrics);
        // Check for error patterns
        this.analyzeErrorPattern(errorCode, currentMetrics);
    }
    analyzeErrorPattern(errorCode, metrics) {
        const recentErrors = metrics.occurrences.filter(occurrence => Date.now() - occurrence.timestamp.getTime() < 5 * 60 * 1000 // Last 5 minutes
        );
        if (recentErrors.length >= 10) {
            config_1.logger.warn('High error rate detected', {
                errorCode,
                count: recentErrors.length,
                timeWindow: '5 minutes'
            });
        }
        // Check for repeated errors from same source
        const errorSources = new Map();
        recentErrors.forEach(occurrence => {
            if (occurrence.error instanceof types_1.BaseError) {
                const source = occurrence.error.details?.source || 'unknown';
                errorSources.set(source, (errorSources.get(source) || 0) + 1);
            }
        });
        errorSources.forEach((count, source) => {
            if (count >= 5) {
                config_1.logger.warn('Repeated errors from same source', {
                    errorCode,
                    source,
                    count
                });
            }
        });
    }
    getMetrics() {
        return new Map(this.metrics);
    }
    clearMetrics() {
        this.metrics.clear();
    }
}
exports.errorMonitor = new ErrorMonitor();
