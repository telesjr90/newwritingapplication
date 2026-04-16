import { vi } from 'vitest';
import type { AnalyticsEvent, AnalyticsMetrics } from '../../types/analytics';
import { analyticsService } from '../core/analytics';

interface AnalyticsTestCase {
  events: AnalyticsEvent[];
  expectedMetrics: Partial<AnalyticsMetrics>;
  shouldThrowError?: boolean;
}

describe('Analytics Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    analyticsService.reset();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('tracks single event correctly', async () => {
    const event = {
      name: 'page_view',
      category: 'engagement',
      timestamp: Date.now(),
      data: { page: '/home' },
    };

    await analyticsService.trackEvent(event.name, event.data);

    const metrics = analyticsService.getMetrics();
    expect(metrics.pageViews).toBe(1);
    expect(metrics.interactions).toBe(1);
  });

  it('batches multiple events correctly', async () => {
    const events = [
      {
        name: 'button_click',
        category: 'interaction',
        timestamp: Date.now(),
        data: { buttonId: 'submit' },
      },
      {
        name: 'form_submit',
        category: 'conversion',
        timestamp: Date.now(),
        data: { formId: 'signup' },
      },
    ];

    for (const event of events) {
      await analyticsService.trackEvent(event.name, event.data);
    }

    const metrics = analyticsService.getMetrics();
    expect(metrics.interactions).toBe(2);
    expect(metrics.events).toHaveLength(2);
  });

  it('handles tracking errors gracefully', async () => {
    const errorEvent = {
      name: 'error_event',
      category: 'error',
      timestamp: Date.now(),
      data: { error: new Error('Test error') },
    };

    await expect(
      analyticsService.trackEvent(errorEvent.name, errorEvent.data)
    ).rejects.toThrow('Invalid event data');

    const metrics = analyticsService.getMetrics();
    expect(metrics.errors).toBe(1);
    expect(metrics.interactions).toBe(0);
  });

  it('calculates session metrics correctly', async () => {
    const startTime = Date.now();
    const events = [
      {
        name: 'session_start',
        category: 'session',
        timestamp: startTime,
        data: { userId: 'test-user' },
      },
      {
        name: 'session_end',
        category: 'session',
        timestamp: startTime + 5000, // 5 seconds later
        data: { userId: 'test-user' },
      },
    ];

    for (const event of events) {
      await analyticsService.trackEvent(event.name, event.data);
    }

    const metrics = analyticsService.getMetrics();
    expect(metrics.sessionDuration).toBeGreaterThanOrEqual(5000);
    expect(metrics.sessions).toBe(1);
  });

  it('determines experiment winner correctly', async () => {
    // Setup experiment data
    const controlData = Array.from({ length: 100 }, () => ({
      value: Math.random() * 10 + 90, // Control group: 90-100 range
    }));

    const variantData = Array.from({ length: 100 }, () => ({
      value: Math.random() * 10 + 95, // Variant group: 95-105 range
    }));

    analyticsService.recordExperimentData('test-exp', {
      control: controlData,
      variant: variantData,
    });

    const result = analyticsService.determineWinner('test-exp');

    expect(result).toEqual({
      winner: 'variant',
      improvement: expect.any(Number),
      confidence: expect.any(Number),
    });
    expect(result.improvement).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0.95);
  });
});
