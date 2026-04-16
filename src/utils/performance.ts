import React from 'react';

/**
 * Performance monitoring utility for tracking component and operation performance.
 */
export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

interface PerformanceMetrics {
  FCP: number | null;
  LCP: number | null;
  FID: number | null;
  CLS: number | null;
  TTFB: number | null;
}

interface PerformanceData {
  metrics: PerformanceMetrics;
  metadata: Record<string, unknown>;
}

const initialMetrics: PerformanceMetrics = {
  FCP: null,
  LCP: null,
  FID: null,
  CLS: null,
  TTFB: null,
};

export class PerformanceMonitor {
  private metrics: PerformanceMetrics;
  private observers: ((data: PerformanceData) => void)[];

  constructor() {
    this.metrics = { ...initialMetrics };
    this.observers = [];
    this.setupObservers();
  }

  private setupObservers(): void {
    // First Contentful Paint
    const fcpObserver = new PerformanceObserver(entryList => {
      const entry = entryList.getEntries()[0];
      this.recordMetric('FCP', entry.startTime);
    });
    fcpObserver.observe({ entryTypes: ['paint'] });

    // Largest Contentful Paint
    const lcpObserver = new PerformanceObserver(entryList => {
      const entries = entryList.getEntries();
      const lastEntry = entries[entries.length - 1];
      this.recordMetric('LCP', lastEntry.startTime);
    });
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

    // First Input Delay
    const fidObserver = new PerformanceObserver(entryList => {
      const entry = entryList.getEntries()[0];
      if ('processingStart' in entry) {
        const fid = (entry as PerformanceEventTiming).processingStart - entry.startTime;
        this.recordMetric('FID', fid);
      }
    });
    fidObserver.observe({ entryTypes: ['first-input'] });

    // Cumulative Layout Shift
    const clsObserver = new PerformanceObserver(entryList => {
      let clsValue = 0;
      for (const entry of entryList.getEntries()) {
        if (!entry.hadRecentInput) {
          clsValue += (entry as any).value;
        }
      }
      this.recordMetric('CLS', clsValue);
    });
    clsObserver.observe({ entryTypes: ['layout-shift'] });

    // Time to First Byte
    const navigationObserver = new PerformanceObserver(entryList => {
      const navigationEntry = entryList.getEntries()[0];
      this.recordMetric('TTFB', navigationEntry.responseStart - navigationEntry.requestStart);
    });
    navigationObserver.observe({ entryTypes: ['navigation'] });
  }

  private recordMetric(
    name: keyof PerformanceMetrics,
    value: number,
    metadata: Record<string, unknown> = {}
  ): void {
    this.metrics[name] = value;
    this.notifyObservers(metadata);
  }

  private notifyObservers(metadata: Record<string, unknown>): void {
    const data: PerformanceData = {
      metrics: { ...this.metrics },
      metadata,
    };
    this.observers.forEach(observer => observer(data));
  }

  public subscribe(callback: (data: PerformanceData) => void): () => void {
    this.observers.push(callback);
    return () => {
      this.observers = this.observers.filter(observer => observer !== callback);
    };
  }
}

interface WithPerformanceProps {
  onMetricsUpdate?: (data: PerformanceData) => void;
}

export function withPerformance<P extends WithPerformanceProps>(
  WrappedComponent: React.ComponentType<P>
): React.FC<P> {
  const WithPerformanceComponent = (props: P): JSX.Element => {
    return React.createElement(WrappedComponent, props);
  };

  WithPerformanceComponent.displayName = `WithPerformance(${
    WrappedComponent.displayName || WrappedComponent.name
  })`;
  return WithPerformanceComponent;
}
