import type { ErrorInfo } from 'react';

interface ErrorDetails {
    message: string;
    stack?: string;
    componentStack?: string;
    timestamp: number;
    tags?: Record<string, string>;
    metadata?: Record<string, unknown>;
}

class ErrorTracker {
    private errors: ErrorDetails[] = [];
    private readonly maxErrors: number = 100;
    private readonly defaultTags: Record<string, string>;

    constructor() {
        this.defaultTags = {
            environment: process.env.NODE_ENV || 'development',
            version: process.env.APP_VERSION || '0.0.0'
        };
    }

    trackError(
        error: Error, 
        errorInfo?: ErrorInfo, 
        metadata?: Record<string, unknown>
    ): void {
        const errorDetails: ErrorDetails = {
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

    private reportError(errorDetails: ErrorDetails): void {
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
        } catch (e) {
            // Fail silently in production, but log in development
            if (process.env.NODE_ENV === 'development') {
                console.error('Failed to report error:', e);
            }
        }
    }

    getErrors(): ErrorDetails[] {
        return [...this.errors];
    }

    clearErrors(): void {
        this.errors = [];
    }

    setTag(key: string, value: string): void {
        this.defaultTags[key] = value;
    }

    getErrorCount(): number {
        return this.errors.length;
    }
}

export const errorTracker = new ErrorTracker(); 