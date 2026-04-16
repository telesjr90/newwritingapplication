import { Profiler, ProfilerOnRenderCallback, useCallback, useRef } from 'react';
import { PerformanceMonitor } from '@/utils/hooks/performanceMonitor';

export interface ComponentMetrics {
  id: string;
  phase: 'mount' | 'update';
  actualDuration: number;
  baseDuration: number;
  startTime: number;
  commitTime: number;
  interactions: Set<any>;
}

export const usePerformanceMonitoring = (componentName: string) => {
  const metricsRef = useRef<ComponentMetrics[]>([]);

  const onRenderCallback: ProfilerOnRenderCallback = useCallback(
    (
      id,
      phase,
      actualDuration,
      baseDuration,
      startTime,
      commitTime,
      interactions
    ) => {
      const metrics: ComponentMetrics = {
        id,
        phase: phase as 'mount' | 'update',
        actualDuration,
        baseDuration,
        startTime,
        commitTime,
        interactions,
      };

      metricsRef.current.push(metrics);

      // Record metrics in the global performance monitor
      PerformanceMonitor.recordMetric(`${componentName}_actualDuration`, actualDuration);
      PerformanceMonitor.recordMetric(`${componentName}_baseDuration`, baseDuration);

      if (process.env.NODE_ENV === 'development') {
        console.log(`[Performance] ${componentName} render metrics:`, metrics);
      }
    },
    [componentName]
  );

  const getMetrics = useCallback(() => {
    return metricsRef.current;
  }, []);

  const clearMetrics = useCallback(() => {
    metricsRef.current = [];
  }, []);

  return {
    ProfilerComponent: Profiler,
    onRenderCallback,
    getMetrics,
    clearMetrics,
  };
};
