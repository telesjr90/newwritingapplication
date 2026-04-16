import { vi } from 'vitest';
import { logging } from '../../services/logging';
import { metrics } from '../../services/metrics';
import { monitoring } from '../../services/monitoring';

vi.mock('../../services/monitoring');
vi.mock('../../services/logging');

describe('MetricsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clear all metrics before each test
    metrics.reset();
  });

  it('registers metrics correctly', () => {
    const definition = {
      name: 'test_metric',
      help: 'Test metric help text',
      type: 'counter' as const,
      labelNames: ['label1', 'label2'],
    };

    metrics.registerMetric(definition);
    const registeredMetrics = metrics.getMetrics();
    expect(registeredMetrics.find(m => m.name === 'test_metric')).toBeTruthy();
  });

  it('records metrics with labels', () => {
    const metricName = 'app_user_actions';
    const value = 1;
    const labels = {
      action: 'click',
      component: 'button',
    };

    // Register the metric first
    metrics.registerMetric({
      name: metricName,
      help: 'User action metrics',
      type: 'counter',
      labelNames: Object.keys(labels),
    });

    metrics.recordMetric(metricName, value, labels);
    const recorded = metrics.getMetrics(metricName);

    expect(recorded[0]).toEqual({
      name: metricName,
      value,
      type: 'counter',
      labels,
      timestamp: expect.any(Number),
    });
  });

  it('maintains metric history within limits', () => {
    const metricName = 'test_metric';
    metrics.registerMetric({
      name: metricName,
      help: 'Test metric',
      type: 'counter',
    });

    // Record more metrics than the limit
    for (let i = 0; i < 1100; i++) {
      metrics.recordMetric(metricName, i);
    }

    const recorded = metrics.getMetrics(metricName);
    expect(recorded.length).toBeLessThanOrEqual(1000);
    expect(recorded[recorded.length - 1].value).toBe(1099); // Latest value should be at the end
  });

  it('logs warning for unregistered metrics', () => {
    metrics.recordMetric('unregistered_metric', 1);
    expect(logging.warn).toHaveBeenCalledWith(
      expect.stringContaining('Metric unregistered_metric not registered')
    );
  });

  it('reports metrics to monitoring service', () => {
    const metricName = 'app_performance_timing';
    const value = 100;
    const labels = { type: 'render' };

    // Register the metric first
    metrics.registerMetric({
      name: metricName,
      help: 'Performance timing metrics',
      type: 'gauge',
      labelNames: Object.keys(labels),
    });

    metrics.recordMetric(metricName, value, labels);

    expect(monitoring.logMetrics).toHaveBeenCalledWith(
      expect.objectContaining({
        name: metricName,
        value,
        labels,
      })
    );
  });

  it('handles metric updates correctly', () => {
    const metricName = 'test_counter';

    // Register the metric
    metrics.registerMetric({
      name: metricName,
      help: 'Test counter metric',
      type: 'counter',
    });

    // Record multiple values
    metrics.recordMetric(metricName, 1);
    metrics.recordMetric(metricName, 2);
    metrics.recordMetric(metricName, 3);

    const recorded = metrics.getMetrics(metricName);
    expect(recorded).toHaveLength(3);
    expect(recorded[recorded.length - 1].value).toBe(3);
  });
});
