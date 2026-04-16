import { monitoring } from '../../services/monitoring';
import { vi } from 'vitest';

describe('MonitoringService', () => {
  beforeEach(() => {
    // Reset metrics before each test
    monitoring.logMetrics('test', 0);
  });

  it('logs metrics correctly', () => {
    monitoring.logMetrics('test_metric', 100);
    monitoring.logMetrics('test_metric', 200);

    const metrics = monitoring.getMetrics();
    expect(metrics.test_metric).toBe(300);
  });

  it('logs events correctly', () => {
    const eventData = { key: 'value' };
    monitoring.logEvent('test_event', eventData);

    // Since events are stored internally, we can't directly test them
    // Instead, we verify that the method doesn't throw
    expect(() => monitoring.logEvent('test_event', eventData)).not.toThrow();
  });

  it('handles multiple metrics', () => {
    monitoring.logMetrics('metric1', 100);
    monitoring.logMetrics('metric2', 200);
    monitoring.logMetrics('metric1', 300);

    const metrics = monitoring.getMetrics();
    expect(metrics.metric1).toBe(400);
    expect(metrics.metric2).toBe(200);
  });

  it('returns a copy of metrics', () => {
    monitoring.logMetrics('test_metric', 100);
    const metrics1 = monitoring.getMetrics();
    
    monitoring.logMetrics('test_metric', 100);
    const metrics2 = monitoring.getMetrics();

    expect(metrics1).not.toBe(metrics2);
    expect(metrics2.test_metric).toBe(200);
  });
}); 