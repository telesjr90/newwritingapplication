import { useCallback, useEffect } from 'react';
import { useAnalytics } from '@/features/analytics/hooks/contexts/AnalyticsContext';
import { AnalyticsService } from '@/features/analytics/hooks/services/AnalyticsService';
import {
  AnalyticsConfig,
  AnalyticsEvent,
  DramaticaAnalyticsEvent,
  Metric,
} from '@/features/analytics/hooks/types';

export function useAnalyticsService() {
  const analyticsService = AnalyticsService.getInstance();
  const { actions } = useAnalytics();

  useEffect(() => {
    // Initialize analytics service with default configuration
    analyticsService.configure({
      sampleRate: 1,
      batchSize: 100,
      dramaticaTracking: {
        throughlineAnalysis: true,
        characterAnalysis: true,
        quadAnalysis: true,
      },
    });

    // Track session start
    analyticsService.trackEvent({
      name: 'session_start',
      category: 'session',
      timestamp: Date.now(),
    });

    return () => {
      // Track session end
      analyticsService.trackEvent({
        name: 'session_end',
        category: 'session',
        timestamp: Date.now(),
      });
    };
  }, []);

  const configure = useCallback((config: Partial<AnalyticsConfig>) => {
    analyticsService.configure(config);
  }, []);

  const trackEvent = useCallback(
    (event: AnalyticsEvent) => {
      analyticsService.trackEvent(event);
      actions.trackEvent(event);
    },
    [actions]
  );

  const trackDramaticaEvent = useCallback(
    (event: DramaticaAnalyticsEvent) => {
      analyticsService.trackDramaticaEvent(event);
      actions.trackEvent(event);
    },
    [actions]
  );

  const addMetric = useCallback(
    (metric: Omit<Metric, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newMetric: Metric = {
        ...metric,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      analyticsService.addMetric(newMetric);
      actions.addMetric(metric);
    },
    [actions]
  );

  const updateMetric = useCallback(
    (id: string, updates: Partial<Metric>) => {
      analyticsService.updateMetric(id, updates);
      actions.updateMetric(id, updates);
    },
    [actions]
  );

  const deleteMetric = useCallback(
    (id: string) => {
      analyticsService.deleteMetric(id);
      actions.deleteMetric(id);
    },
    [actions]
  );

  const getMetrics = useCallback(() => {
    return analyticsService.getMetrics();
  }, []);

  const getMetricsByType = useCallback(<T extends Metric>(type: string) => {
    return analyticsService.getMetricsByType<T>(type);
  }, []);

  const getAnalyticsMetrics = useCallback(() => {
    return analyticsService.getAnalyticsMetrics();
  }, []);

  return {
    configure,
    trackEvent,
    trackDramaticaEvent,
    addMetric,
    updateMetric,
    deleteMetric,
    getMetrics,
    getMetricsByType,
    getAnalyticsMetrics,
  };
}
