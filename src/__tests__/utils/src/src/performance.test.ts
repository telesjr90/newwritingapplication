import { performanceMonitor } from './performance';

describe('Performance Monitor', () => {
    beforeEach(() => {
        performanceMonitor.clearOldMetrics();
    });

    it('measures API call duration', async () => {
        const mockApiCall = async () => {
            await new Promise(resolve => setTimeout(resolve, 100));
            return 'result';
        };

        const result = await performanceMonitor.measureAPICall('test', mockApiCall);
        const metrics = performanceMonitor.getMetrics();

        expect(result).toBe('result');
        expect(metrics.apiLatency).toBeGreaterThan(0);
    });

    it('measures component render time', () => {
        performanceMonitor.measureRender('TestComponent', 50);
        const metrics = performanceMonitor.getMetrics();

        expect(metrics.renderTime).toBe(50);
    });

    it('tracks memory usage', () => {
        const metrics = performanceMonitor.getMetrics();
        expect(metrics.memoryUsage).toBeGreaterThanOrEqual(0);
    });
}); 