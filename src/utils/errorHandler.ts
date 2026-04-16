import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';

interface ErrorContext {
    component: string;
    operation: string;
    timestamp: number;
    data?: any;
}

interface ErrorMetrics {
    totalErrors: number;
    errorsByType: Map<string, number>;
    errorsByComponent: Map<string, number>;
    recoveryRate: number;
    meanTimeBetweenErrors: number;
}

export class ErrorHandler {
    private static instance: ErrorHandler;
    private readonly errorHistory: Array<{
        error: Error;
        context: ErrorContext;
        handled: boolean;
        recoveryStrategy: string | null;
    }> = [];
    private readonly recoveryStrategies = new Map<string, (error: Error, context: ErrorContext) => Promise<boolean>>();
    private readonly errorThresholds = new Map<string, number>();
    private readonly componentHealthStatus = new Map<string, {
        status: 'healthy' | 'degraded' | 'failing';
        lastError: number;
        errorCount: number;
    }>();

    private constructor() {
        this.initializeRecoveryStrategies();
        this.initializeErrorThresholds();
    }

    static getInstance(): ErrorHandler {
        if (!ErrorHandler.instance) {
            ErrorHandler.instance = new ErrorHandler();
        }
        return ErrorHandler.instance;
    }

    private initializeRecoveryStrategies(): void {
        // Theme Analysis Recovery Strategies
        this.recoveryStrategies.set('theme_analysis_error', async (error, context) => {
            logger.warn('Attempting theme analysis recovery', { error, context });
            
            try {
                // Attempt to recover by using fallback analysis methods
                if (context.data?.themes) {
                    await this.applyThemeAnalysisFallback(context.data.themes);
                    return true;
                }
            } catch (recoveryError) {
                logger.error('Theme analysis recovery failed', { recoveryError });
            }
            return false;
        });

        // Relationship Analysis Recovery Strategies
        this.recoveryStrategies.set('relationship_analysis_error', async (error, context) => {
            logger.warn('Attempting relationship analysis recovery', { error, context });
            
            try {
                // Attempt to recover by using simplified relationship analysis
                if (context.data?.relationships) {
                    await this.applyRelationshipAnalysisFallback(context.data.relationships);
                    return true;
                }
            } catch (recoveryError) {
                logger.error('Relationship analysis recovery failed', { recoveryError });
            }
            return false;
        });

        // Context Validation Recovery Strategies
        this.recoveryStrategies.set('context_validation_error', async (error, context) => {
            logger.warn('Attempting context validation recovery', { error, context });
            
            try {
                // Attempt to recover by using relaxed validation rules
                if (context.data?.validation) {
                    await this.applyContextValidationFallback(context.data.validation);
                    return true;
                }
            } catch (recoveryError) {
                logger.error('Context validation recovery failed', { recoveryError });
            }
            return false;
        });

        // Memory Management Recovery Strategies
        this.recoveryStrategies.set('memory_error', async (error, context) => {
            logger.warn('Attempting memory management recovery', { error, context });
            
            try {
                // Attempt to recover by freeing memory and reducing batch size
                await this.applyMemoryManagementRecovery();
                return true;
            } catch (recoveryError) {
                logger.error('Memory management recovery failed', { recoveryError });
            }
            return false;
        });
    }

    private initializeErrorThresholds(): void {
        this.errorThresholds.set('theme_analysis_error', 3);
        this.errorThresholds.set('relationship_analysis_error', 3);
        this.errorThresholds.set('context_validation_error', 5);
        this.errorThresholds.set('memory_error', 2);
    }

    async handleError(error: Error, context: ErrorContext): Promise<boolean> {
        const measurementId = 'error-handling';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Log the error
            logger.error('Error occurred', { error, context });

            // Update component health status
            this.updateComponentHealth(context.component, error);

            // Record error in history
            const errorRecord: {
                error: Error;
                context: ErrorContext;
                handled: boolean;
                recoveryStrategy: string | null;
            } = {
                error,
                context,
                handled: false,
                recoveryStrategy: null
            };
            this.errorHistory.push(errorRecord);

            // Check if we have a recovery strategy
            const recoveryStrategy = this.recoveryStrategies.get(error.name);
            if (recoveryStrategy) {
                // Attempt recovery
                const recovered = await recoveryStrategy(error, context);
                errorRecord.handled = recovered;
                if (recovered) {
                    errorRecord.recoveryStrategy = error.name;
                    logger.info('Error successfully recovered', { error, context });
                    return true;
                }
            }

            // Check if error threshold is exceeded
            if (this.isErrorThresholdExceeded(error.name)) {
                this.handleErrorThresholdExceeded(error.name, context);
            }

            return false;

        } catch (handlingError) {
            logger.error('Error during error handling', { handlingError });
            return false;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private updateComponentHealth(
        component: string,
        error: Error
    ): void {
        const currentStatus = this.componentHealthStatus.get(component) || {
            status: 'healthy',
            lastError: 0,
            errorCount: 0
        };

        currentStatus.lastError = Date.now();
        currentStatus.errorCount++;

        // Update status based on error frequency
        const errorFrequency = this.calculateErrorFrequency(component);
        if (errorFrequency > 0.5) { // More than 1 error per 2 seconds
            currentStatus.status = 'failing';
        } else if (errorFrequency > 0.2) { // More than 1 error per 5 seconds
            currentStatus.status = 'degraded';
        }

        this.componentHealthStatus.set(component, currentStatus);
    }

    private calculateErrorFrequency(component: string): number {
        const status = this.componentHealthStatus.get(component);
        if (!status) {return 0;}

        const timeWindow = 60 * 1000; // 1 minute
        const relevantErrors = this.errorHistory.filter(record => 
            record.context.component === component &&
            record.context.timestamp > Date.now() - timeWindow
        );

        return relevantErrors.length / (timeWindow / 1000);
    }

    private isErrorThresholdExceeded(errorType: string): boolean {
        const threshold = this.errorThresholds.get(errorType);
        if (!threshold) {return false;}

        const recentErrors = this.errorHistory.filter(record => 
            record.error.name === errorType &&
            record.context.timestamp > Date.now() - 5 * 60 * 1000 // Last 5 minutes
        );

        return recentErrors.length >= threshold;
    }

    private handleErrorThresholdExceeded(
        errorType: string,
        context: ErrorContext
    ): void {
        logger.error('Error threshold exceeded', { errorType, context });
        
        // Update component status to failing
        this.componentHealthStatus.set(context.component, {
            status: 'failing',
            lastError: Date.now(),
            errorCount: this.componentHealthStatus.get(context.component)?.errorCount || 0
        });

        // Implement circuit breaker pattern
        this.applyCircuitBreaker(context.component);
    }

    private applyCircuitBreaker(component: string): void {
        // Implement circuit breaker logic to prevent cascading failures
        logger.warn('Circuit breaker applied to component', { component });
        // Additional implementation details would go here
    }

    private async applyThemeAnalysisFallback(themes: any[]): Promise<void> {
        // Implement fallback theme analysis logic
        logger.info('Applying theme analysis fallback');
        // Additional implementation details would go here
    }

    private async applyRelationshipAnalysisFallback(relationships: any[]): Promise<void> {
        // Implement fallback relationship analysis logic
        logger.info('Applying relationship analysis fallback');
        // Additional implementation details would go here
    }

    private async applyContextValidationFallback(validation: any): Promise<void> {
        // Implement fallback context validation logic
        logger.info('Applying context validation fallback');
        // Additional implementation details would go here
    }

    private async applyMemoryManagementRecovery(): Promise<void> {
        // Implement memory management recovery logic
        logger.info('Applying memory management recovery');
        // Additional implementation details would go here
    }

    getErrorMetrics(): ErrorMetrics {
        const now = Date.now();
        const errorsByType = new Map<string, number>();
        const errorsByComponent = new Map<string, number>();
        let recoveredErrors = 0;
        const totalErrors = this.errorHistory.length;

        // Calculate error distributions
        this.errorHistory.forEach(record => {
            // Count by error type
            const count = errorsByType.get(record.error.name) || 0;
            errorsByType.set(record.error.name, count + 1);

            // Count by component
            const componentCount = errorsByComponent.get(record.context.component) || 0;
            errorsByComponent.set(record.context.component, componentCount + 1);

            // Count recovered errors
            if (record.handled) {recoveredErrors++;}
        });

        // Calculate mean time between errors
        const sortedTimestamps = this.errorHistory
            .map(record => record.context.timestamp)
            .sort((a, b) => a - b);
        
        let totalTimeBetween = 0;
        let intervals = 0;
        for (let i = 1; i < sortedTimestamps.length; i++) {
            totalTimeBetween += sortedTimestamps[i] - sortedTimestamps[i - 1];
            intervals++;
        }

        return {
            totalErrors,
            errorsByType,
            errorsByComponent,
            recoveryRate: totalErrors > 0 ? recoveredErrors / totalErrors : 1,
            meanTimeBetweenErrors: intervals > 0 ? totalTimeBetween / intervals : 0
        };
    }

    getComponentHealth(component: string): string {
        const status = this.componentHealthStatus.get(component);
        return status ? status.status : 'healthy';
    }

    clearErrorHistory(): void {
        this.errorHistory.length = 0;
        this.componentHealthStatus.clear();
    }
} 
