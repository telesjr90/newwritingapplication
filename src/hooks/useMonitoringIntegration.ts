import { useEffect, useCallback } from 'react';
import { useMonitoring } from '@/hooks/providers/MonitoringProvider';
import { useError } from '@/hooks/useError';
import { AppError } from '@/hooks/errors/AppError';
import { ERROR_SEVERITIES } from '@/hooks/constants/errors';
import { formatErrorForLogging } from '@/hooks/utils/errorUtils';

interface MonitoringOptions {
  component: string;
  enableAutoReporting?: boolean;
  errorFilter?: (error: Error) => boolean;
  onError?: (error: AppError) => void;
  severity?: keyof typeof ERROR_SEVERITIES;
}

interface MonitoringIntegration {
  reportError: (error: Error) => void;
  reportMetric: (name: string, value: number) => void;
  reportEvent: (name: string, data?: Record<string, unknown>) => void;
  startSpan: (name: string) => () => void;
}

export const useMonitoringIntegration = ({
  component,
  enableAutoReporting = true,
  errorFilter,
  onError,
  severity = 'ERROR',
}: MonitoringOptions): MonitoringIntegration => {
  const { reportError: reportToMonitoring } = useMonitoring();
  const { handleError } = useError({ component });

  useEffect(() => {
    if (enableAutoReporting) {
      const errorHandler = (event: ErrorEvent) => {
        const error = event.error || new Error(event.message);
        if (!errorFilter || errorFilter(error)) {
          const appError = handleError(error, {
            action: 'unhandled-error',
            data: {
              filename: event.filename,
              lineno: event.lineno,
              colno: event.colno,
            },
          });
          onError?.(appError);
        }
      };

      const rejectionHandler = (event: PromiseRejectionEvent) => {
        const error =
          event.reason instanceof Error ? event.reason : new Error(String(event.reason));
        if (!errorFilter || errorFilter(error)) {
          const appError = handleError(error, {
            action: 'unhandled-rejection',
          });
          onError?.(appError);
        }
      };

      window.addEventListener('error', errorHandler);
      window.addEventListener('unhandledrejection', rejectionHandler);

      return () => {
        window.removeEventListener('error', errorHandler);
        window.removeEventListener('unhandledrejection', rejectionHandler);
      };
    }
  }, [enableAutoReporting, errorFilter, handleError, onError]);

  const reportError = useCallback(
    (error: Error) => {
      if (!errorFilter || errorFilter(error)) {
        const appError = handleError(error);
        onError?.(appError);
      }
    },
    [errorFilter, handleError, onError]
  );

  const reportMetric = useCallback(
    (name: string, value: number) => {
      try {
        reportToMonitoring(
          {
            name: 'MetricReport',
            message: `Metric reported: ${name}`,
            data: { metricName: name, value },
            severity: 'INFO',
            timestamp: Date.now(),
          },
          {
            component,
            action: 'report-metric',
            data: { metricName: name, value },
          }
        );
      } catch (error) {
        handleError(error, {
          action: 'report-metric',
          data: { metricName: name, value },
        });
      }
    },
    [component, handleError, reportToMonitoring]
  );

  const reportEvent = useCallback(
    (name: string, data?: Record<string, unknown>) => {
      try {
        reportToMonitoring(
          {
            name: 'EventReport',
            message: `Event reported: ${name}`,
            data,
            severity: 'INFO',
            timestamp: Date.now(),
          },
          {
            component,
            action: 'report-event',
            data: { eventName: name, ...data },
          }
        );
      } catch (error) {
        handleError(error, {
          action: 'report-event',
          data: { eventName: name, ...data },
        });
      }
    },
    [component, handleError, reportToMonitoring]
  );

  const startSpan = useCallback(
    (name: string) => {
      const startTime = Date.now();
      const spanId = Math.random().toString(36).substring(2);

      reportEvent(`span_start:${name}`, { spanId, startTime });

      return () => {
        const endTime = Date.now();
        const duration = endTime - startTime;

        reportEvent(`span_end:${name}`, {
          spanId,
          startTime,
          endTime,
          duration,
        });

        reportMetric(`span_duration:${name}`, duration);
      };
    },
    [reportEvent, reportMetric]
  );

  return {
    reportError,
    reportMetric,
    reportEvent,
    startSpan,
  };
}; 
