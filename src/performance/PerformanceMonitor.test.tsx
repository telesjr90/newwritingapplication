import { act, render } from '@testing-library/react';
import { PerformanceMonitor, formatBytes } from './PerformanceMonitor';

// Mock performance API
const mockPerformance = {
  now: jest.fn(),
  memory: {
    usedJSHeapSize: 1024 * 1024,
    totalJSHeapSize: 2 * 1024 * 1024,
    jsHeapSizeLimit: 4 * 1024 * 1024,
  },
  getEntriesByType: jest.fn(),
};

// Mock PerformanceObserver
const mockObserve = jest.fn();
const mockDisconnect = jest.fn();
global.PerformanceObserver = jest.fn().mockImplementation(callback => ({
  observe: mockObserve,
  disconnect: mockDisconnect,
}));

describe('PerformanceMonitor', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    global.performance = mockPerformance as any;
    mockPerformance.now.mockReturnValue(0);
    mockPerformance.getEntriesByType.mockReturnValue([
      { name: 'first-contentful-paint', startTime: 100 },
    ]);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<PerformanceMonitor />);
    expect(container).toBeTruthy();
  });

  it('displays initial metrics', () => {
    const { getByText } = render(<PerformanceMonitor />);
    expect(getByText('Performance Metrics')).toBeInTheDocument();
    expect(getByText(/FPS:/)).toBeInTheDocument();
    expect(getByText(/Memory Usage:/)).toBeInTheDocument();
    expect(getByText(/Web Vitals:/)).toBeInTheDocument();
  });

  it('updates FPS metrics', () => {
    mockPerformance.now
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(2000);

    const { getByText } = render(<PerformanceMonitor />);

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByText(/FPS:/)).toBeInTheDocument();
  });

  it('updates memory metrics', () => {
    const { getByText } = render(<PerformanceMonitor />);

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByText(/Memory Usage:/)).toBeInTheDocument();
    expect(getByText(/1 MB/)).toBeInTheDocument();
  });
});

describe('formatBytes', () => {
  it('formats bytes correctly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1024 * 1024)).toBe('1 MB');
    expect(formatBytes(1024 * 1024 * 1024)).toBe('1 GB');
  });

  it('handles decimal values', () => {
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(1.5 * 1024 * 1024)).toBe('1.5 MB');
  });
});

describe('Web Vitals', () => {
  it('observes web vital metrics', () => {
    render(<PerformanceMonitor />);
    expect(mockObserve).toHaveBeenCalledWith({
      entryTypes: ['largest-contentful-paint'],
    });
    expect(mockObserve).toHaveBeenCalledWith({
      entryTypes: ['first-input'],
    });
    expect(mockObserve).toHaveBeenCalledWith({
      entryTypes: ['layout-shift'],
    });
  });

  it('displays FCP from performance entries', () => {
    const { getByText } = render(<PerformanceMonitor />);
    expect(getByText('FCP: 100ms')).toBeInTheDocument();
  });
});
