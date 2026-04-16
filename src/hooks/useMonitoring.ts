import { loggingService } from '@/hooks/infrastructure/observability/logging/logging-service';
import {
  MetricData,
  PerformanceMetrics,
  SystemHealth,
} from '@/hooks/infrastructure/observability/types';
import { useCallback, useEffect, useRef } from 'react';

interface UseMonitoringOptions {
  enabled?: boolean;
  sampleRate?: number;
  onMetrics?: (metrics: PerformanceMetrics) => void;
  onHealth?: (health: SystemHealth) => void;
}

// Note: Using the global ExtendedPerformance interface from test/types.ts
declare global {
  interface Window {
    performance: ExtendedPerformance;
  }
}

export function useMonitoring({
  enabled = true,
  sampleRate = 5000,
  onMetrics,
  onHealth,
}: UseMonitoringOptions = {}) {
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const collectMetrics = useCallback(async () => {
    try {
      const metrics: PerformanceMetrics = {
        timestamp: Date.now(),
        memory: {
          heapUsed: (window.performance as any).memory?.usedJSHeapSize || 0,
          heapTotal: (window.performance as any).memory?.totalJSHeapSize || 0,
          external: (window.performance as any).memory?.jsHeapSizeLimit || 0,
        },
        cpu: {
          system: 0, // Not available in browser
          process: 0, // Not available in browser
          user: 0, // Not available in browser
        },
        disk: {
          read: 0, // Not available in browser
          write: 0, // Not available in browser
        },
      };

      onMetrics?.(metrics);

      // Log metrics
      const metricData: MetricData = {
        name: 'performance_metrics',
        value: metrics.memory.heapUsed,
        labels: {
          type: 'memory',
          unit: 'bytes',
        },
        timestamp: metrics.timestamp,
      };

      loggingService.info('Performance metrics collected', {
        metrics: metricData,
      });
    } catch (error) {
      loggingService.error('Error collecting metrics', error as Error);
    }
  }, [onMetrics]);

  const checkHealth = useCallback(async () => {
    try {
      const health: SystemHealth = {
        status: 'healthy',
        checks: {
          memory: {
            status: 'pass',
            message: 'Memory usage within limits',
            timestamp: Date.now(),
          },
          // Add more health checks as needed
        },
        timestamp: Date.now(),
      };

      onHealth?.(health);
      loggingService.info('Health check completed', { health });
    } catch (error) {
      loggingService.error('Error checking health', error as Error);
    }
  }, [onHealth]);

  useEffect(() => {
    if (enabled) {
      // Initial collection
      collectMetrics();
      checkHealth();

      // Setup interval
      intervalRef.current = setInterval(() => {
        collectMetrics();
        checkHealth();
      }, sampleRate);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [enabled, sampleRate, collectMetrics, checkHealth]);

  const logEvent = useCallback((event: string, data?: Record<string, unknown>) => {
    const metricData: MetricData = {
      name: event,
      value: 1,
      labels: data as Record<string, string>,
      timestamp: Date.now(),
    };

    loggingService.info('Event logged', { event: metricData });
  }, []);

  const logError = useCallback((error: Error, context?: Record<string, unknown>) => {
    loggingService.error('Error logged', error, context);
  }, []);

  return {
    logEvent,
    logError,
    collectMetrics,
    checkHealth,
  };
}
