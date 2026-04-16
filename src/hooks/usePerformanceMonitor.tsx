import { useEffect, useRef, useCallback } from 'react';

interface PerformanceMetrics {
  fcp: number | null;
  lcp: number | null;
  fid: number | null;
  cls: number | null;
  ttfb: number | null;
  navigationTiming: NavigationTiming | null;
  resourceTiming: ResourceTiming[];
  memoryUsage: MemoryUsage | null;
}

interface NavigationTiming {
  pageLoadTime: number;
  dnsLookupTime: number;
  tcpConnectionTime: number;
  serverResponseTime: number;
  domLoadTime: number;
  resourceLoadTime: number;
}

interface ResourceTiming {
  name: string;
  duration: number;
  transferSize: number;
  initiatorType: string;
}

interface MemoryUsage {
  jsHeapSizeLimit: number;
  totalJSHeapSize: number;
  usedJSHeapSize: number;
}

interface PerformanceMonitorOptions {
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;
  sampleRate?: number;
  reportingEndpoint?: string;
  enableResourceTiming?: boolean;
  enableMemoryMonitoring?: boolean;
}

export function usePerformanceMonitor({
  onMetricsUpdate,
  sampleRate = 1,
  reportingEndpoint,
  enableResourceTiming = true,
  enableMemoryMonitoring = true,
}: PerformanceMonitorOptions = {}) {
  const metricsRef = useRef<PerformanceMetrics>({
    fcp: null,
    lcp: null,
    fid: null,
    cls: null,
    ttfb: null,
    navigationTiming: null,
    resourceTiming: [],
    memoryUsage: null,
  });

  const updateMetrics = useCallback(() => {
    onMetricsUpdate?.(metricsRef.current);

    if (reportingEndpoint) {
      fetch(reportingEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metricsRef.current),
      }).catch(console.error);
    }
  }, [onMetricsUpdate, reportingEndpoint]);

  // First Contentful Paint
  useEffect(() => {
    if (Math.random() > sampleRate) {return;}

    const paintObserver = new PerformanceObserver((entries) => {
      entries.getEntries().forEach((entry) => {
        if (entry.name === 'first-contentful-paint') {
          metricsRef.current.fcp = entry.startTime;
          updateMetrics();
        }
      });
    });

    paintObserver.observe({ entryTypes: ['paint'] });

    return () => paintObserver.disconnect();
  }, [sampleRate, updateMetrics]);

  // Largest Contentful Paint
  useEffect(() => {
    if (Math.random() > sampleRate) {return;}

    const lcpObserver = new PerformanceObserver((entries) => {
      const lastEntry = entries.getEntries().pop();
      if (lastEntry) {
        metricsRef.current.lcp = lastEntry.startTime;
        updateMetrics();
      }
    });

    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

    return () => lcpObserver.disconnect();
  }, [sampleRate, updateMetrics]);

  // First Input Delay
  useEffect(() => {
    if (Math.random() > sampleRate) {return;}

    const fidObserver = new PerformanceObserver((entries) => {
      entries.getEntries().forEach((entry) => {
        if (entry.name === 'first-input') {
          metricsRef.current.fid = entry.processingStart - entry.startTime;
          updateMetrics();
        }
      });
    });

    fidObserver.observe({ entryTypes: ['first-input'] });

    return () => fidObserver.disconnect();
  }, [sampleRate, updateMetrics]);

  // Cumulative Layout Shift
  useEffect(() => {
    if (Math.random() > sampleRate) {return;}

    let cumulativeLayoutShift = 0;

    const clsObserver = new PerformanceObserver((entries) => {
      entries.getEntries().forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          cumulativeLayoutShift += entry.value;
          metricsRef.current.cls = cumulativeLayoutShift;
          updateMetrics();
        }
      });
    });

    clsObserver.observe({ entryTypes: ['layout-shift'] });

    return () => clsObserver.disconnect();
  }, [sampleRate, updateMetrics]);

  // Time to First Byte
  useEffect(() => {
    if (Math.random() > sampleRate) {return;}

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      metricsRef.current.ttfb = navigation.responseStart - navigation.requestStart;
      metricsRef.current.navigationTiming = {
        pageLoadTime: navigation.loadEventEnd - navigation.startTime,
        dnsLookupTime: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcpConnectionTime: navigation.connectEnd - navigation.connectStart,
        serverResponseTime: navigation.responseEnd - navigation.requestStart,
        domLoadTime: navigation.domContentLoadedEventEnd - navigation.responseEnd,
        resourceLoadTime: navigation.loadEventEnd - navigation.domContentLoadedEventEnd,
      };
      updateMetrics();
    }
  }, [sampleRate, updateMetrics]);

  // Resource Timing
  useEffect(() => {
    if (!enableResourceTiming || Math.random() > sampleRate) {return;}

    const resourceObserver = new PerformanceObserver((entries) => {
      const resources = entries.getEntries().map((entry) => ({
        name: entry.name,
        duration: entry.duration,
        transferSize: (entry as PerformanceResourceTiming).transferSize,
        initiatorType: (entry as PerformanceResourceTiming).initiatorType,
      }));

      metricsRef.current.resourceTiming = resources;
      updateMetrics();
    });

    resourceObserver.observe({ entryTypes: ['resource'] });

    return () => resourceObserver.disconnect();
  }, [enableResourceTiming, sampleRate, updateMetrics]);

  // Memory Usage
  useEffect(() => {
    if (!enableMemoryMonitoring || Math.random() > sampleRate) {return;}

    const measureMemory = () => {
      const memory = (performance as any).memory;
      if (memory) {
        metricsRef.current.memoryUsage = {
          jsHeapSizeLimit: memory.jsHeapSizeLimit,
          totalJSHeapSize: memory.totalJSHeapSize,
          usedJSHeapSize: memory.usedJSHeapSize,
        };
        updateMetrics();
      }
    };

    const interval = setInterval(measureMemory, 5000);
    measureMemory();

    return () => clearInterval(interval);
  }, [enableMemoryMonitoring, sampleRate, updateMetrics]);

  return metricsRef.current;
}

// Helper HOC for components that need performance monitoring
export function withPerformanceMonitoring<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: PerformanceMonitorOptions = {}
) {
  return function WithPerformanceMonitoringWrapper(props: P) {
    usePerformanceMonitor(options);
    return <WrappedComponent {...props} />;
  };
} 