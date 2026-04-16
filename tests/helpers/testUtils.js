"use strict";
import { beforeEach, afterEach, expect, vi } from 'vitest';
import { performanceMonitor } from '../../utils/performance';
import { errorTracker } from '../../utils/errorTracking';
import { monitoringService } from '../../utils/monitoring';

export const setupTestEnvironment = () => {
    const env = {
        errorMocks: {
            trackError: vi.spyOn(errorTracker, 'trackError'),
            clearErrors: vi.spyOn(errorTracker, 'clearErrors')
        },
        performanceMocks: {
            trackMetric: vi.spyOn(monitoringService, 'trackMetric'),
            measureRender: vi.spyOn(performanceMonitor, 'measureRender'),
            sendAlert: vi.spyOn(monitoringService, 'sendAlert')
        }
    };

    beforeEach(() => {
        vi.clearAllMocks();
        performanceMonitor.reset();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    return env;
};

export const measureTestPerformance = async (testFn) => {
    const startTime = performance.now();
    try {
        await testFn();
    } finally {
        const duration = performance.now() - startTime;
        performanceMonitor.trackMetric('test_execution_time', duration);
    }
};

export const expectErrorHandling = (error) => {
    expect(errorTracker.trackError).toHaveBeenCalledWith(expect.objectContaining({
        message: error.message,
        stack: expect.any(String)
    }));
};

export const expectPerformanceTracking = (operationName) => {
    expect(performanceMonitor.measureRender).toHaveBeenCalledWith(operationName, expect.any(Number));
};

export const createTestComponent = ({ name = 'TestComponent', errorRate = 0, performanceImpact = 0, children }) => {
    return function TestComponent() {
        if (errorRate > 0 && Math.random() < errorRate) {
            throw new Error(`${name} error simulation`);
        }

        if (performanceImpact > 0) {
            const start = performance.now();
            while (performance.now() - start < performanceImpact) {
                // Simulate performance impact
            }
        }

        return children || <div>Test Component Content</div>;
    };
};
