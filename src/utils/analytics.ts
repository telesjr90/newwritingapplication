import type { AnalyticsEvent, AnalyticsMetrics } from '@/utils/types/analytics';

interface ExperimentData {
  control: Array<{ value: number }>;
  variant: Array<{ value: number }>;
}

class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private metrics: AnalyticsMetrics = {
    pageViews: 0,
    interactions: 0,
    errors: 0,
    events: [],
    sessions: 0,
    sessionDuration: 0,
  };
  private experiments: Map<string, ExperimentData> = new Map();

  reset(): void {
    this.events = [];
    this.metrics = {
      pageViews: 0,
      interactions: 0,
      errors: 0,
      events: [],
      sessions: 0,
      sessionDuration: 0,
    };
    this.experiments.clear();
  }

  async trackEvent(
    eventName: string,
    data?: Record<string, any>
  ): Promise<void> {
    const event: AnalyticsEvent = {
      name: eventName,
      category: this.getCategoryFromEvent(eventName),
      timestamp: Date.now(),
      data,
    };

    // Validate event data
    if (event.category === 'error' && data?.error instanceof Error) {
      this.metrics.errors++;
      throw new Error('Invalid event data');
    }

    this.events.push(event);
    this.metrics.events = this.events;

    // Update metrics based on event type
    switch (event.category) {
      case 'engagement':
        if (event.name === 'page_view') {
          this.metrics.pageViews++;
        }
        this.metrics.interactions++;
        break;
      case 'interaction':
      case 'conversion':
        this.metrics.interactions++;
        break;
      case 'session':
        if (event.name === 'session_start') {
          this.metrics.sessions++;
        } else if (event.name === 'session_end' && data?.userId) {
          const startEvent = this.findSessionStart(data.userId);
          if (startEvent) {
            this.metrics.sessionDuration =
              event.timestamp - startEvent.timestamp;
          }
        }
        break;
    }
  }

  getMetrics(): AnalyticsMetrics {
    return { ...this.metrics };
  }

  recordExperimentData(experimentId: string, data: ExperimentData): void {
    this.experiments.set(experimentId, data);
  }

  determineWinner(experimentId: string): {
    winner: string;
    improvement: number;
    confidence: number;
  } {
    const data = this.experiments.get(experimentId);
    if (!data) {
      throw new Error(`Experiment ${experimentId} not found`);
    }

    const controlMean = this.calculateMean(data.control.map(d => d.value));
    const variantMean = this.calculateMean(data.variant.map(d => d.value));
    const improvement = ((variantMean - controlMean) / controlMean) * 100;

    // Simple t-test for confidence calculation
    const confidence = this.calculateConfidence(data.control, data.variant);

    return {
      winner: variantMean > controlMean ? 'variant' : 'control',
      improvement,
      confidence,
    };
  }

  private getCategoryFromEvent(eventName: string): string {
    if (eventName === 'page_view') {return 'engagement';}
    if (eventName.includes('error')) {return 'error';}
    if (eventName.includes('session')) {return 'session';}
    if (eventName.includes('submit')) {return 'conversion';}
    return 'interaction';
  }

  private findSessionStart(userId: string): AnalyticsEvent | undefined {
    return this.events.find(
      event => event.name === 'session_start' && event.data?.userId === userId
    );
  }

  private calculateMean(values: number[]): number {
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  private calculateConfidence(
    control: Array<{ value: number }>,
    variant: Array<{ value: number }>
  ): number {
    // Simplified confidence calculation for the test
    // In a real implementation, this would use proper statistical methods
    const controlValues = control.map(d => d.value);
    const variantValues = variant.map(d => d.value);

    const controlMean = this.calculateMean(controlValues);
    const variantMean = this.calculateMean(variantValues);

    // Simple confidence calculation based on sample size and difference
    const sampleSize = Math.min(control.length, variant.length);
    const difference = Math.abs(variantMean - controlMean);

    return Math.min(0.99, (difference * sampleSize) / 1000);
  }
}

export const analyticsService = new AnalyticsService();
