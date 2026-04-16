import { useCallback, useRef } from 'react';
import { PerformanceMetrics } from '@/features/virtualization/types';

export const usePerformanceTracking = (id: string) => {
  const metricsRef = useRef<PerformanceMetrics>({
    renderTime: 0,
    scrollTime: 0,
    visibleItems: 0,
  });

  const startMeasurement = useCallback(() => {
    return performance.now();
  }, []);

  const endMeasurement = useCallback((startTime: number, type: keyof PerformanceMetrics) => {
    const duration = performance.now() - startTime;
    metricsRef.current[type] = duration;

    // Log performance metrics
    console.debug(`[VirtualizedList:${id}] ${type}:`, {
      duration: `${duration.toFixed(2)}ms`,
      ...metricsRef.current,
    });
  }, [id]);

  const trackVisibleItems = useCallback((count: number) => {
    metricsRef.current.visibleItems = count;
  }, []);

  return {
    startMeasurement,
    endMeasurement,
    trackVisibleItems,
    getMetrics: () => ({ ...metricsRef.current }),
  };
};
