import { performanceMonitoring } from '../../services/performanceMonitoring';
import { monitoring } from '../../services/monitoring';
import { vi } from 'vitest';

// Mock monitoring service
vi.mock('../../services/monitoring');

describe('PerformanceMonitoringService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    performanceMonitoring.resetMetrics();
  });

  it('tracks API calls correctly', () => {
    performanceMonitoring.trackRequestTime(Date.now() - 100);
    performanceMonitoring.trackRequestTime(Date.now() - 200);

    const metrics = performanceMonitoring.getPerformanceMetrics();
    expect(metrics.averageResponseTime).toBeGreaterThan(0);
    expect(metrics.totalRequests).toBe(2);
  });

  it('tracks errors correctly', () => {
    performanceMonitoring.trackError();
    performanceMonitoring.trackError();

    const metrics = performanceMonitoring.getPerformanceMetrics();
    expect(metrics.errorCount).toBe(2);
    expect(metrics.errorRate).toBe(1); // 2 errors / 2 total requests
  });

  it('tracks memory usage', () => {
    const mockMemoryUsage = {
      heapUsed: 1000000,
      heapTotal: 2000000
    };

    vi.spyOn(process, 'memoryUsage').mockReturnValue(mockMemoryUsage as any);

    performanceMonitoring.trackMemoryUsage();

    const metrics = performanceMonitoring.getPerformanceMetrics();
    expect(metrics.memoryUsage).toBe(0.5); // 1000000 / 2000000
  });

  it('tracks CPU usage', () => {
    const mockStartUsage = { user: 1000000, system: 500000 };
    const mockEndUsage = { user: 2000000, system: 1000000 };

    vi.spyOn(process, 'cpuUsage')
      .mockReturnValueOnce(mockStartUsage)
      .mockReturnValueOnce(mockEndUsage);

    performanceMonitoring.trackCPUUsage();
    vi.runAllTimers();

    const metrics = performanceMonitoring.getPerformanceMetrics();
    expect(metrics.cpuUsage).toBeGreaterThanOrEqual(0);
  });

  it('resets metrics correctly', () => {
    performanceMonitoring.trackRequestTime(Date.now() - 100);
    performanceMonitoring.trackError();
    performanceMonitoring.resetMetrics();

    const metrics = performanceMonitoring.getPerformanceMetrics();
    expect(metrics.totalRequests).toBe(0);
    expect(metrics.errorCount).toBe(0);
    expect(metrics.averageResponseTime).toBe(0);
  });
}); 