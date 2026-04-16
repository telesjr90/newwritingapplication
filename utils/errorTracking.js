"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorTracker = void 0;
class ErrorTracker {
    constructor() {
        this.errors = [];
        this.maxErrors = 100;
        this.defaultTags = {
            environment: process.env.NODE_ENV || 'development',
            version: process.env.APP_VERSION || '0.0.0'
        };
    }
    trackError(error, errorInfo, metadata) {
        const errorDetails = {
            message: error.message,
            stack: error.stack,
            componentStack: errorInfo?.componentStack,
            timestamp: Date.now(),
            tags: { ...this.defaultTags },
            metadata
        };
        this.errors.unshift(errorDetails);
        if (this.errors.length > this.maxErrors) {
            this.errors.pop();
        }
        this.reportError(errorDetails);
    }
    reportError(errorDetails) {
        // Log to console in development
        if (process.env.NODE_ENV === 'development') {
            console.error('Error tracked:', errorDetails);
            return;
        }
        // In production, send to error tracking service
        // Implementation would depend on the service being used
        try {
            // Example: send to error tracking service
            console.log('Sending error to tracking service:', errorDetails);
        }
        catch (e) {
            // Fail silently in production, but log in development
            if (process.env.NODE_ENV === 'development') {
                console.error('Failed to report error:', e);
            }
        }
    }
    getErrors() {
        return [...this.errors];
    }
    clearErrors() {
        this.errors = [];
    }
    setTag(key, value) {
        this.defaultTags[key] = value;
    }
    getErrorCount() {
        return this.errors.length;
    }
}
exports.errorTracker = new ErrorTracker();
