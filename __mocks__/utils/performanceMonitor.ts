import { vi } from 'vitest';

export const performanceMonitor = {
  recordMetric: vi.fn(),
  startTimer: vi.fn(),
  endTimer: vi.fn(),
  getMetrics: vi.fn(),
  clearMetrics: vi.fn(),
  recordEvent: vi.fn(),
  getEvents: vi.fn(),
  clearEvents: vi.fn(),
};

export default performanceMonitor;
