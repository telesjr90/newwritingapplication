import type { FC, ReactElement } from 'react';
import { performanceMonitor } from '../../utils/performance';
import { errorTracker } from '../../utils/errorTracking';
import { monitoringService } from '../../utils/monitoring';
import type { MetricData } from '../../types/monitoring';

interface TestComponentProps {
    name?: string;
    errorRate?: number;
    performanceImpact?: number;
    children?: ReactElement;
}

interface TestEnvironment {
    errorMocks: {
        trackError: jest.SpyInstance;
        clearErrors: jest.SpyInstance;
    };
    performanceMocks: {
        trackMetric: jest.SpyInstance<void, [string, number]>;
        measureRender: jest.SpyInstance;
        sendAlert: jest.SpyInstance;
    };
}

export const setupTestEnvironment = (): TestEnvironment => {
    const env = {
        errorMocks: {
            trackError: jest.spyOn(errorTracker, 'trackError'),
            clearErrors: jest.spyOn(errorTracker, 'clearErrors')
        },
        performanceMocks: {
            trackMetric: jest.spyOn(monitoringService, 'trackMetric'),
            measureRender: jest.spyOn(performanceMonitor, 'measureRender'),
            sendAlert: jest.spyOn(monitoringService, 'sendAlert')
        }
    };

    beforeEach(() => {
        jest.clearAllMocks();
        performanceMonitor.reset();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    return env;
};

export const measureTestPerformance = async (testFn: () => Promise<void> | void): Promise<void> => {
    const startTime = performance.now();
    try {
        await testFn();
    } finally {
        const duration = performance.now() - startTime;
        performanceMonitor.trackMetric('test_execution_time', duration);
    }
};

export const expectErrorHandling = (error: Error): void => {
    expect(errorTracker.trackError).toHaveBeenCalledWith(
        expect.objectContaining({
            message: error.message,
            stack: expect.any(String)
        })
    );
};

export const expectPerformanceTracking = (operationName: string): void => {
    expect(performanceMonitor.measureRender).toHaveBeenCalledWith(
        operationName,
        expect.any(Number)
    );
};

export const createTestComponent: FC<TestComponentProps> = ({
    name = 'TestComponent',
    errorRate = 0,
    performanceImpact = 0,
    children
}) => {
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