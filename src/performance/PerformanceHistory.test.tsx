import { act, render } from '@testing-library/react';
import { renderHook } from '@testing-library/react-hooks';
import {
  PerformanceHistory,
  usePerformanceHistory,
} from './PerformanceHistory';

const createMockMetrics = (overrides = {}) => ({
  fps: 60,
  memory: {
    usedJSHeapSize: 1024 * 1024,
    totalJSHeapSize: 2 * 1024 * 1024,
    jsHeapSizeLimit: 4 * 1024 * 1024,
  },
  timing: {
    fcp: 1000,
    lcp: 2000,
    fid: 50,
    cls: 0.05,
  },
  ...overrides,
});

const createMockHistoryPoint = (timestamp: number) => ({
  timestamp,
  fps: 60,
  memoryUsage: 1,
  fcp: 1000,
  lcp: 2000,
  fid: 50,
  cls: 0.05,
});

describe('usePerformanceHistory', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-01-01'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('initializes with empty history', () => {
    const { result } = renderHook(() => usePerformanceHistory());
    expect(result.current.history).toEqual([]);
  });

  it('adds data points to history', () => {
    const { result } = renderHook(() => usePerformanceHistory());
    const metrics = createMockMetrics();

    act(() => {
      result.current.addDataPoint(metrics);
    });

    expect(result.current.history).toHaveLength(1);
    expect(result.current.history[0]).toMatchObject({
      fps: 60,
      memoryUsage: 1, // 1MB
      fcp: 1000,
      lcp: 2000,
      fid: 50,
      cls: 0.05,
    });
  });

  it('limits history to maximum points', () => {
    const { result } = renderHook(() => usePerformanceHistory());
    const metrics = createMockMetrics();

    // Add more than MAX_HISTORY_POINTS data points
    for (let i = 0; i < 110; i++) {
      act(() => {
        result.current.addDataPoint(metrics);
      });
    }

    expect(result.current.history).toHaveLength(100); // MAX_HISTORY_POINTS
  });
});

describe('PerformanceHistory', () => {
  const mockHistory = [
    createMockHistoryPoint(Date.now() - 2000),
    createMockHistoryPoint(Date.now() - 1000),
    createMockHistoryPoint(Date.now()),
  ];

  it('renders without crashing', () => {
    const { container } = render(<PerformanceHistory history={mockHistory} />);
    expect(container).toBeTruthy();
  });

  it('displays all chart sections', () => {
    const { getByText } = render(<PerformanceHistory history={mockHistory} />);
    expect(getByText('Performance History')).toBeInTheDocument();
    expect(getByText('FPS Over Time')).toBeInTheDocument();
    expect(getByText('Memory Usage (MB) Over Time')).toBeInTheDocument();
    expect(getByText('Web Vitals Over Time')).toBeInTheDocument();
    expect(getByText('Cumulative Layout Shift Over Time')).toBeInTheDocument();
  });

  it('renders charts with correct data', () => {
    const { container } = render(<PerformanceHistory history={mockHistory} />);
    const charts = container.querySelectorAll('.recharts-wrapper');
    expect(charts).toHaveLength(4); // One for each metric type
  });

  it('formats timestamps correctly', () => {
    const date = new Date('2024-01-01T12:34:56');
    const { getByText } = render(
      <PerformanceHistory history={[createMockHistoryPoint(date.getTime())]} />
    );
    expect(getByText('12:34:56')).toBeInTheDocument();
  });

  it('handles empty history', () => {
    const { container } = render(<PerformanceHistory history={[]} />);
    const charts = container.querySelectorAll('.recharts-wrapper');
    expect(charts).toHaveLength(4); // Charts should still render, just empty
  });

  it('displays legends for all metrics', () => {
    const { getByText } = render(<PerformanceHistory history={mockHistory} />);
    expect(getByText('FPS')).toBeInTheDocument();
    expect(getByText('MEMORYUSAGE')).toBeInTheDocument();
    expect(getByText('FCP')).toBeInTheDocument();
    expect(getByText('LCP')).toBeInTheDocument();
    expect(getByText('FID')).toBeInTheDocument();
    expect(getByText('CLS')).toBeInTheDocument();
  });
});
