import { useCallback } from 'react';
import {
  metrics,
  monitoring,
} from '@/hooks/infrastructure/observability/monitoring';

interface UseObservabilityOptions {
  component?: string;
  includeMetrics?: boolean;
}

export function useObservability(options: UseObservabilityOptions = {}) {
  const { component, includeMetrics = true } = options;

  const logEvent = useCallback(
    (event: string, data?: Record<string, unknown>) => {
      const eventData = component ? { ...data, component } : data;
      monitoring.logEvent(event, eventData);
    },
    [component]
  );

  const logError = useCallback(
    (error: Error, context?: Record<string, unknown>) => {
      const errorContext = component ? { ...context, component } : context;
      monitoring.logError(error, errorContext);
    },
    [component]
  );

  const recordMetric = useCallback(
    (name: string, value: number, labels?: Record<string, string>) => {
      if (includeMetrics) {
        const metricLabels = component ? { ...labels, component } : labels;
        metrics.recordMetric(name, value, metricLabels);
      }
    },
    [component, includeMetrics]
  );

  return {
    logEvent,
    logError,
    recordMetric,
  };
}
