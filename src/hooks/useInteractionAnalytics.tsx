import { useEffect, useCallback, useRef } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface InteractionAnalyticsOptions {
  enabled?: boolean;
  trackClicks?: boolean;
  trackHovers?: boolean;
  trackScroll?: boolean;
  trackForms?: boolean;
  trackErrors?: boolean;
  trackPerformance?: boolean;
  sampleRate?: number;
  excludeSelectors?: string[];
  includeSelectors?: string[];
  onInteraction?: (event: InteractionEvent) => void;
}

interface InteractionEvent {
  type: string;
  target: {
    tagName: string;
    id?: string;
    className?: string;
    href?: string;
    text?: string;
  };
  timestamp: number;
  metadata?: Record<string, any>;
}

interface ScrollMetrics {
  scrollDepth: number;
  scrollDirection: 'up' | 'down';
  viewportHeight: number;
  documentHeight: number;
}

export function useInteractionAnalytics({
  enabled = true,
  trackClicks = true,
  trackHovers = true,
  trackScroll = true,
  trackForms = true,
  trackErrors = true,
  trackPerformance = true,
  sampleRate = 1,
  excludeSelectors = [],
  includeSelectors = [],
  onInteraction,
}: InteractionAnalyticsOptions = {}) {
  const { trackEvent } = useAnalytics({ enabled });
  const lastScrollTop = useRef(0);
  const scrollTimeout = useRef<NodeJS.Timeout>();
  const performanceObserver = useRef<PerformanceObserver>();

  // Check if element should be tracked
  const shouldTrackElement = useCallback(
    (element: Element): boolean => {
      if (!enabled || Math.random() > sampleRate) {return false;}

      // Check exclude selectors
      if (excludeSelectors.some((selector) => element.matches(selector))) {
        return false;
      }

      // Check include selectors
      if (includeSelectors.length > 0) {
        return includeSelectors.some((selector) => element.matches(selector));
      }

      return true;
    },
    [enabled, sampleRate, excludeSelectors, includeSelectors]
  );

  // Get element metadata
  const getElementMetadata = useCallback((element: Element) => {
    return {
      tagName: element.tagName.toLowerCase(),
      id: element.id || undefined,
      className: element.className || undefined,
      href: (element as HTMLAnchorElement).href || undefined,
      text: element.textContent?.trim() || undefined,
    };
  }, []);

  // Track click events
  useEffect(() => {
    if (!trackClicks) {return;}

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!shouldTrackElement(target)) {return;}

      const interactionEvent: InteractionEvent = {
        type: 'click',
        target: getElementMetadata(target),
        timestamp: Date.now(),
        metadata: {
          x: event.clientX,
          y: event.clientY,
          pageX: event.pageX,
          pageY: event.pageY,
        },
      };

      trackEvent({
        type: 'interaction',
        category: 'user_interaction',
        action: 'click',
        label: interactionEvent.target.tagName,
        metadata: interactionEvent,
      });

      onInteraction?.(interactionEvent);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [trackClicks, shouldTrackElement, getElementMetadata, trackEvent, onInteraction]);

  // Track hover events
  useEffect(() => {
    if (!trackHovers) {return;}

    const handleMouseEnter = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!shouldTrackElement(target)) {return;}

      const interactionEvent: InteractionEvent = {
        type: 'hover',
        target: getElementMetadata(target),
        timestamp: Date.now(),
      };

      trackEvent({
        type: 'interaction',
        category: 'user_interaction',
        action: 'hover',
        label: interactionEvent.target.tagName,
        metadata: interactionEvent,
      });

      onInteraction?.(interactionEvent);
    };

    document.addEventListener('mouseenter', handleMouseEnter, true);
    return () => document.removeEventListener('mouseenter', handleMouseEnter, true);
  }, [trackHovers, shouldTrackElement, getElementMetadata, trackEvent, onInteraction]);

  // Track scroll events
  useEffect(() => {
    if (!trackScroll) {return;}

    const getScrollMetrics = (): ScrollMetrics => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const viewportHeight = window.innerHeight;
      const documentHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      );
      const scrollDepth = (scrollTop + viewportHeight) / documentHeight;
      const scrollDirection = scrollTop > lastScrollTop.current ? 'down' : 'up';
      lastScrollTop.current = scrollTop;

      return {
        scrollDepth,
        scrollDirection,
        viewportHeight,
        documentHeight,
      };
    };

    const handleScroll = () => {
      if (!enabled || Math.random() > sampleRate) {return;}

      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }

      scrollTimeout.current = setTimeout(() => {
        const metrics = getScrollMetrics();
        const interactionEvent: InteractionEvent = {
          type: 'scroll',
          target: {
            tagName: 'window',
          },
          timestamp: Date.now(),
          metadata: metrics,
        };

        trackEvent({
          type: 'interaction',
          category: 'user_interaction',
          action: 'scroll',
          metadata: interactionEvent,
        });

        onInteraction?.(interactionEvent);
      }, 150);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }
    };
  }, [trackScroll, enabled, sampleRate, trackEvent, onInteraction]);

  // Track form interactions
  useEffect(() => {
    if (!trackForms) {return;}

    const handleFormInteraction = (event: Event) => {
      const target = event.target as Element;
      if (!shouldTrackElement(target)) {return;}

      const interactionEvent: InteractionEvent = {
        type: event.type,
        target: getElementMetadata(target),
        timestamp: Date.now(),
        metadata: {
          value: (target as HTMLInputElement).value?.length || 0,
          inputType: (target as HTMLInputElement).type,
        },
      };

      trackEvent({
        type: 'interaction',
        category: 'form_interaction',
        action: event.type,
        label: interactionEvent.target.tagName,
        metadata: interactionEvent,
      });

      onInteraction?.(interactionEvent);
    };

    document.addEventListener('focus', handleFormInteraction, true);
    document.addEventListener('blur', handleFormInteraction, true);
    document.addEventListener('change', handleFormInteraction, true);
    document.addEventListener('submit', handleFormInteraction, true);

    return () => {
      document.removeEventListener('focus', handleFormInteraction, true);
      document.removeEventListener('blur', handleFormInteraction, true);
      document.removeEventListener('change', handleFormInteraction, true);
      document.removeEventListener('submit', handleFormInteraction, true);
    };
  }, [trackForms, shouldTrackElement, getElementMetadata, trackEvent, onInteraction]);

  // Track errors
  useEffect(() => {
    if (!trackErrors) {return;}

    const handleError = (event: ErrorEvent) => {
      if (!enabled || Math.random() > sampleRate) {return;}

      const interactionEvent: InteractionEvent = {
        type: 'error',
        target: {
          tagName: 'window',
        },
        timestamp: Date.now(),
        metadata: {
          message: event.message,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          stack: event.error?.stack,
        },
      };

      trackEvent({
        type: 'interaction',
        category: 'error',
        action: 'javascript_error',
        label: event.message,
        metadata: interactionEvent,
      });

      onInteraction?.(interactionEvent);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, [trackErrors, enabled, sampleRate, trackEvent, onInteraction]);

  // Track performance
  useEffect(() => {
    if (!trackPerformance) {return;}

    performanceObserver.current = new PerformanceObserver((list) => {
      if (!enabled || Math.random() > sampleRate) {return;}

      list.getEntries().forEach((entry) => {
        const interactionEvent: InteractionEvent = {
          type: 'performance',
          target: {
            tagName: 'window',
          },
          timestamp: Date.now(),
          metadata: {
            entryType: entry.entryType,
            name: entry.name,
            startTime: entry.startTime,
            duration: entry.duration,
            ...entry.toJSON(),
          },
        };

        trackEvent({
          type: 'interaction',
          category: 'performance',
          action: entry.entryType,
          label: entry.name,
          metadata: interactionEvent,
        });

        onInteraction?.(interactionEvent);
      });
    });

    performanceObserver.current.observe({
      entryTypes: ['navigation', 'resource', 'paint', 'largest-contentful-paint'],
    });

    return () => performanceObserver.current?.disconnect();
  }, [trackPerformance, enabled, sampleRate, trackEvent, onInteraction]);

  return {
    trackEvent,
  };
}

// Helper HOC for components that need interaction analytics
export function withInteractionAnalytics<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: InteractionAnalyticsOptions = {}
) {
  return function WithInteractionAnalyticsWrapper(props: P) {
    const analytics = useInteractionAnalytics(options);
    return <WrappedComponent {...props} analytics={analytics} />;
  };
} 