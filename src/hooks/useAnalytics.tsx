import { useCallback, useEffect, useRef } from 'react';

interface AnalyticsEvent {
  type: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface AnalyticsOptions {
  enabled?: boolean;
  sampleRate?: number;
  reportingEndpoint?: string;
  batchSize?: number;
  flushInterval?: number;
  onEvent?: (event: AnalyticsEvent) => void;
  autoTrackPageViews?: boolean;
  autoTrackClicks?: boolean;
  autoTrackErrors?: boolean;
  autoTrackPerformance?: boolean;
}

interface AnalyticsState {
  sessionId: string;
  events: AnalyticsEvent[];
  lastFlush: number;
}

export function useAnalytics({
  enabled = true,
  sampleRate = 1,
  reportingEndpoint,
  batchSize = 10,
  flushInterval = 5000,
  onEvent,
  autoTrackPageViews = true,
  autoTrackClicks = true,
  autoTrackErrors = true,
  autoTrackPerformance = true,
}: AnalyticsOptions = {}) {
  const stateRef = useRef<AnalyticsState>({
    sessionId: generateSessionId(),
    events: [],
    lastFlush: Date.now(),
  });

  const shouldTrack = useCallback(() => {
    return enabled && Math.random() <= sampleRate;
  }, [enabled, sampleRate]);

  const trackEvent = useCallback(
    (event: Omit<AnalyticsEvent, 'timestamp'>) => {
      if (!shouldTrack()) {return;}

      const fullEvent: AnalyticsEvent = {
        ...event,
        timestamp: Date.now(),
      };

      stateRef.current.events.push(fullEvent);
      onEvent?.(fullEvent);

      if (stateRef.current.events.length >= batchSize) {
        flushEvents();
      }
    },
    [shouldTrack, batchSize, onEvent]
  );

  const flushEvents = useCallback(async () => {
    if (stateRef.current.events.length === 0) {return;}

    const events = [...stateRef.current.events];
    stateRef.current.events = [];
    stateRef.current.lastFlush = Date.now();

    if (reportingEndpoint) {
      try {
        await fetch(reportingEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sessionId: stateRef.current.sessionId,
            events,
          }),
        });
      } catch (error) {
        console.error('Failed to send analytics events:', error);
        // Re-add failed events to the queue
        stateRef.current.events.unshift(...events);
      }
    }
  }, [reportingEndpoint]);

  // Auto-flush interval
  useEffect(() => {
    if (!enabled) {return;}

    const interval = setInterval(() => {
      if (Date.now() - stateRef.current.lastFlush >= flushInterval) {
        flushEvents();
      }
    }, Math.min(flushInterval, 10000));

    return () => clearInterval(interval);
  }, [enabled, flushInterval, flushEvents]);

  // Page view tracking
  useEffect(() => {
    if (!enabled || !autoTrackPageViews) {return;}

    const trackPageView = () => {
      trackEvent({
        type: 'pageview',
        category: 'navigation',
        action: 'view',
        label: window.location.pathname,
        metadata: {
          url: window.location.href,
          referrer: document.referrer,
        },
      });
    };

    trackPageView();

    window.addEventListener('popstate', trackPageView);
    return () => window.removeEventListener('popstate', trackPageView);
  }, [enabled, autoTrackPageViews, trackEvent]);

  // Click tracking
  useEffect(() => {
    if (!enabled || !autoTrackClicks) {return;}

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const clickableElements = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'];

      if (clickableElements.includes(target.tagName)) {
        trackEvent({
          type: 'click',
          category: 'interaction',
          action: 'click',
          label: target.tagName.toLowerCase(),
          metadata: {
            text: target.textContent?.trim() || '',
            id: target.id,
            className: target.className,
          },
        });
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [enabled, autoTrackClicks, trackEvent]);

  // Error tracking
  useEffect(() => {
    if (!enabled || !autoTrackErrors) {return;}

    const handleError = (event: ErrorEvent) => {
      trackEvent({
        type: 'error',
        category: 'error',
        action: 'uncaught',
        label: event.message,
        metadata: {
          stack: event.error?.stack,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      trackEvent({
        type: 'error',
        category: 'error',
        action: 'unhandled_rejection',
        label: String(event.reason),
        metadata: {
          reason: event.reason,
        },
      });
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [enabled, autoTrackErrors, trackEvent]);

  // Performance tracking
  useEffect(() => {
    if (!enabled || !autoTrackPerformance) {return;}

    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'navigation') {
          trackEvent({
            type: 'performance',
            category: 'performance',
            action: 'navigation',
            metadata: {
              navigationTiming: entry.toJSON(),
            },
          });
        } else if (entry.entryType === 'largest-contentful-paint') {
          trackEvent({
            type: 'performance',
            category: 'performance',
            action: 'lcp',
            value: entry.startTime,
          });
        }
      });
    });

    observer.observe({ entryTypes: ['navigation', 'largest-contentful-paint'] });
    return () => observer.disconnect();
  }, [enabled, autoTrackPerformance, trackEvent]);

  return {
    trackEvent,
    flushEvents,
  };
}

// Helper function to generate a session ID
function generateSessionId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Helper HOC for components that need analytics
export function withAnalytics<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: AnalyticsOptions = {}
) {
  return function WithAnalyticsWrapper(props: P) {
    const analytics = useAnalytics(options);
    return <WrappedComponent {...props} analytics={analytics} />;
  };
} 