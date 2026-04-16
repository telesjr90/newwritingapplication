import { act, render } from '@testing-library/react';
import { PerformanceDashboard } from './PerformanceDashboard';

// Mock the hooks
jest.mock('./PerformanceMonitor', () => ({
  usePerformanceMonitor: () => ({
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
  }),
}));

jest.mock('./PerformanceHistory', () => ({
  usePerformanceHistory: () => ({
    history: [
      {
        timestamp: Date.now() - 2000,
        fps: 60,
        memoryUsage: 1,
        fcp: 1000,
        lcp: 2000,
        fid: 50,
        cls: 0.05,
      },
      {
        timestamp: Date.now() - 1000,
        fps: 59,
        memoryUsage: 1.1,
        fcp: 1100,
        lcp: 2100,
        fid: 55,
        cls: 0.06,
      },
      {
        timestamp: Date.now(),
        fps: 58,
        memoryUsage: 1.2,
        fcp: 1200,
        lcp: 2200,
        fid: 60,
        cls: 0.07,
      },
    ],
    addDataPoint: jest.fn(),
  }),
  PerformanceHistory: () => (
    <div data-testid="performance-history">History</div>
  ),
}));

jest.mock('./PerformanceRecommendations', () => ({
  PerformanceRecommendations: ({ metrics }: any) => (
    <div data-testid="performance-recommendations">Recommendations</div>
  ),
}));

describe('PerformanceDashboard', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-01-01'));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<PerformanceDashboard />);
    expect(container).toBeTruthy();
  });

  it('displays the dashboard title', () => {
    const { getByText } = render(<PerformanceDashboard />);
    expect(getByText('Performance Dashboard')).toBeInTheDocument();
  });

  it('displays current metrics section', () => {
    const { getByText } = render(<PerformanceDashboard />);
    expect(getByText('Current Metrics')).toBeInTheDocument();
    expect(getByText(/FPS:/)).toBeInTheDocument();
    expect(getByText(/Memory Usage:/)).toBeInTheDocument();
    expect(getByText(/Web Vitals:/)).toBeInTheDocument();
  });

  it('displays performance recommendations', () => {
    const { getByTestId } = render(<PerformanceDashboard />);
    expect(getByTestId('performance-recommendations')).toBeInTheDocument();
  });

  it('displays performance history', () => {
    const { getByTestId } = render(<PerformanceDashboard />);
    expect(getByTestId('performance-history')).toBeInTheDocument();
  });

  it('displays performance tips section', () => {
    const { getByText } = render(<PerformanceDashboard />);
    expect(getByText('Performance Tips')).toBeInTheDocument();
    expect(getByText(/FPS Target:/)).toBeInTheDocument();
    expect(getByText(/Memory Management:/)).toBeInTheDocument();
    expect(getByText(/Web Vitals Targets:/)).toBeInTheDocument();
    expect(getByText(/Optimization Tips:/)).toBeInTheDocument();
  });

  it('updates history periodically', () => {
    const { getByTestId } = render(<PerformanceDashboard />);

    // Fast-forward time by 1 second
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByTestId('performance-history')).toBeInTheDocument();
  });

  it('formats memory values correctly', () => {
    const { getByText } = render(<PerformanceDashboard />);
    expect(getByText(/1.00 MB \/ 2.00 MB/)).toBeInTheDocument();
  });

  it('formats timing values correctly', () => {
    const { getByText } = render(<PerformanceDashboard />);
    expect(getByText('FCP: 1000.00ms')).toBeInTheDocument();
    expect(getByText('LCP: 2000.00ms')).toBeInTheDocument();
    expect(getByText('FID: 50.00ms')).toBeInTheDocument();
    expect(getByText('CLS: 0.050')).toBeInTheDocument();
  });

  it('cleans up interval on unmount', () => {
    const { unmount } = render(<PerformanceDashboard />);
    const clearIntervalSpy = jest.spyOn(window, 'clearInterval');

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
  });
});
