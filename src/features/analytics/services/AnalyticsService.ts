import {
  AnalyticsConfig,
  AnalyticsEvent,
  AnalyticsMetrics,
  DramaticaAnalyticsEvent,
  ImpactMetric,
  Metric,
  PerformanceMetric,
  TrendMetric,
} from '@/features/analytics/services/types';

export class AnalyticsService {
  private static instance: AnalyticsService;
  private config: AnalyticsConfig;
  private events: AnalyticsEvent[];
  private metrics: Map<string, Metric>;
  private batchQueue: AnalyticsEvent[];
  private flushInterval: NodeJS.Timeout | null;

  private constructor() {
    this.config = {
      sampleRate: 1,
      batchSize: 100,
      dramaticaTracking: {
        throughlineAnalysis: true,
        characterAnalysis: true,
        quadAnalysis: true,
      },
    };
    this.events = [];
    this.metrics = new Map();
    this.batchQueue = [];
    this.flushInterval = null;
    this.initializeFlushInterval();
  }

  public static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  public configure(config: Partial<AnalyticsConfig>): void {
    this.config = { ...this.config, ...config };
    this.initializeFlushInterval();
  }

  public trackEvent(event: AnalyticsEvent): void {
    if (Math.random() <= (this.config.sampleRate || 1)) {
      this.batchQueue.push(event);
      if (this.batchQueue.length >= (this.config.batchSize || 100)) {
        this.flush();
      }
    }
  }

  public trackDramaticaEvent(event: DramaticaAnalyticsEvent): void {
    const { dramaticaTracking } = this.config;
    if (
      dramaticaTracking &&
      dramaticaTracking[
        `${event.dramaticaContext.analysisType}Analysis` as keyof typeof dramaticaTracking
      ]
    ) {
      this.trackEvent(event);
    }
  }

  public addMetric(metric: Metric): void {
    this.metrics.set(metric.id, metric);
    this.trackEvent({
      name: 'metric_added',
      category: 'metrics',
      timestamp: Date.now(),
      data: { metricId: metric.id, type: this.getMetricType(metric) },
    });
  }

  public updateMetric(id: string, updates: Partial<Metric>): void {
    const metric = this.metrics.get(id);
    if (metric) {
      const updatedMetric = { ...metric, ...updates, updatedAt: new Date() };
      this.metrics.set(id, updatedMetric);
      this.trackEvent({
        name: 'metric_updated',
        category: 'metrics',
        timestamp: Date.now(),
        data: { metricId: id, updates },
      });
    }
  }

  public deleteMetric(id: string): void {
    if (this.metrics.delete(id)) {
      this.trackEvent({
        name: 'metric_deleted',
        category: 'metrics',
        timestamp: Date.now(),
        data: { metricId: id },
      });
    }
  }

  public getMetrics(): Metric[] {
    return Array.from(this.metrics.values());
  }

  public getMetricsByType<T extends Metric>(type: string): T[] {
    return this.getMetrics().filter(
      metric => this.getMetricType(metric) === type
    ) as T[];
  }

  public getAnalyticsMetrics(): AnalyticsMetrics {
    const dramaticaEvents = this.events.filter(
      event => event.category === 'dramatica'
    ) as DramaticaAnalyticsEvent[];

    return {
      sessionDuration: this.calculateSessionDuration(),
      pageViews: this.events.filter(event => event.name === 'page_view').length,
      interactions: this.events.filter(
        event => event.category === 'interaction'
      ).length,
      dramatica: {
        analysisCount: dramaticaEvents.length,
        averageAnalysisTime:
          dramaticaEvents.reduce(
            (sum, event) => sum + event.performance.analysisTime,
            0
          ) / dramaticaEvents.length,
        throughlineDistribution:
          this.calculateThroughlineDistribution(dramaticaEvents),
        characterArchetypeDistribution:
          this.calculateArchetypeDistribution(dramaticaEvents),
      },
    };
  }

  private initializeFlushInterval(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }
    this.flushInterval = setInterval(() => this.flush(), 30000); // Flush every 30 seconds
  }

  private flush(): void {
    if (this.batchQueue.length > 0) {
      this.events.push(...this.batchQueue);
      // In a real implementation, you would send the events to your analytics backend here
      this.batchQueue = [];
    }
  }

  private getMetricType(metric: Metric): string {
    if (this.isTrendMetric(metric)) {return 'trend';}
    if (this.isImpactMetric(metric)) {return 'impact';}
    if (this.isPerformanceMetric(metric)) {return 'performance';}
    return 'basic';
  }

  private isTrendMetric(metric: Metric): metric is TrendMetric {
    return 'currentValue' in metric && 'historicalValues' in metric;
  }

  private isImpactMetric(metric: Metric): metric is ImpactMetric {
    return 'impact' in metric && 'severity' in metric;
  }

  private isPerformanceMetric(metric: Metric): metric is PerformanceMetric {
    return 'duration' in metric;
  }

  private calculateSessionDuration(): number {
    const sessionEvents = this.events.filter(
      event => event.name === 'session_start' || event.name === 'session_end'
    );
    if (sessionEvents.length < 2) {return 0;}

    const starts = sessionEvents
      .filter(event => event.name === 'session_start')
      .map(event => event.timestamp);
    const ends = sessionEvents
      .filter(event => event.name === 'session_end')
      .map(event => event.timestamp);

    return ends.reduce(
      (sum, end, i) => sum + (end - (starts[i] || starts[starts.length - 1])),
      0
    );
  }

  private calculateThroughlineDistribution(
    events: DramaticaAnalyticsEvent[]
  ): Record<string, number> {
    return events.reduce((acc, event) => {
      const type = event.dramaticaContext.throughlineType || 'unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private calculateArchetypeDistribution(
    events: DramaticaAnalyticsEvent[]
  ): Record<string, number> {
    return events.reduce((acc, event) => {
      const archetype = event.dramaticaContext.archetype || 'unknown';
      acc[archetype] = (acc[archetype] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }
}
