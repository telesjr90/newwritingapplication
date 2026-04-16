import { screen } from '@testing-library/react';
import { within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { performanceMonitor } from '../utils/performance';
import { errorTracker } from '../utils/errorTracking';
import { monitoringService } from '../utils/monitoring';

export const resetAllMocks = () => {
    vi.clearAllMocks();
    performanceMonitor.reset();
    errorTracker.clearErrors();
};

export const mockConsoleError = () => {
    const originalError = console.error;
    beforeAll(() => {
        console.error = vi.fn();
    });
    afterAll(() => {
        console.error = originalError;
    });
};

export const mockPerformanceAPI = () => {
    const originalPerformance = global.performance;
    beforeAll(() => {
        global.performance = {
            ...originalPerformance,
            mark: vi.fn(),
            measure: vi.fn(),
            getEntriesByName: vi.fn(),
            clearMarks: vi.fn(),
            clearMeasures: vi.fn(),
            memory: {
                jsHeapSizeLimit: 2000000000,
                totalJSHeapSize: 1000000000,
                usedJSHeapSize: 500000000
            }
        } as unknown as Performance;
    });
    afterAll(() => {
        global.performance = originalPerformance;
    });
};

export const findByTestId = async (testId: string, container?: HTMLElement) => {
    const context = container || document.body;
    return within(context).findByTestId(testId);
};

export const queryByTestId = (testId: string, container?: HTMLElement) => {
    const context = container || document.body;
    return within(context).queryByTestId(testId);
};

export const getByTestId = (testId: string, container?: HTMLElement) => {
    const context = container || document.body;
    return within(context).getByTestId(testId);
};

export const setupUserEvent = () => userEvent.setup();

export const waitForLoadingToFinish = async () => {
    const loader = screen.queryByTestId('loader');
    if (loader) {
        await screen.findByTestId('content');
    }
};

export const mockEnvironmentVariables = (variables: Record<string, string>) => {
    const originalEnv = process.env;
    beforeAll(() => {
        process.env = {
            ...originalEnv,
            ...variables
        };
    });
    afterAll(() => {
        process.env = originalEnv;
    });
};

export const mockMonitoringService = () => {
    beforeEach(() => {
        monitoringService.stop();
        monitoringService.updateConfig({
            sampleRate: 1, // Always sample in tests
            errorThreshold: 1,
            performanceThreshold: {
                apiLatency: 100,
                renderTime: 50,
                memoryUsage: 1000000
            }
        });
    });
    afterEach(() => {
        monitoringService.stop();
    });
}; 