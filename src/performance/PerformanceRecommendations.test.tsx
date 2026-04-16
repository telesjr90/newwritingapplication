import { render } from '@testing-library/react';
import { PerformanceRecommendations } from './PerformanceRecommendations';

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

describe('PerformanceRecommendations', () => {
  it('renders without crashing', () => {
    const metrics = createMockMetrics();
    const { container } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(container).toBeTruthy();
  });

  it('displays success message when all metrics are good', () => {
    const metrics = createMockMetrics();
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(
      getByText('Performance metrics are within acceptable ranges')
    ).toBeInTheDocument();
  });

  it('shows warning for low FPS', () => {
    const metrics = createMockMetrics({ fps: 45 });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('Frame rate could be improved')).toBeInTheDocument();
  });

  it('shows error for very low FPS', () => {
    const metrics = createMockMetrics({ fps: 25 });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('Low frame rate detected')).toBeInTheDocument();
  });

  it('shows warning for high memory usage', () => {
    const metrics = createMockMetrics({
      memory: {
        usedJSHeapSize: 1.5 * 1024 * 1024,
        totalJSHeapSize: 2 * 1024 * 1024,
        jsHeapSizeLimit: 4 * 1024 * 1024,
      },
    });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('Memory usage is getting high')).toBeInTheDocument();
  });

  it('shows error for very high memory usage', () => {
    const metrics = createMockMetrics({
      memory: {
        usedJSHeapSize: 1.9 * 1024 * 1024,
        totalJSHeapSize: 2 * 1024 * 1024,
        jsHeapSizeLimit: 4 * 1024 * 1024,
      },
    });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('High memory usage')).toBeInTheDocument();
  });

  it('shows error for slow FCP', () => {
    const metrics = createMockMetrics({
      timing: {
        fcp: 2500,
        lcp: 2000,
        fid: 50,
        cls: 0.05,
      },
    });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('Slow First Contentful Paint')).toBeInTheDocument();
  });

  it('shows error for poor LCP', () => {
    const metrics = createMockMetrics({
      timing: {
        fcp: 1000,
        lcp: 3000,
        fid: 50,
        cls: 0.05,
      },
    });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('Poor Largest Contentful Paint')).toBeInTheDocument();
  });

  it('shows warning for high FID', () => {
    const metrics = createMockMetrics({
      timing: {
        fcp: 1000,
        lcp: 2000,
        fid: 150,
        cls: 0.05,
      },
    });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('High First Input Delay')).toBeInTheDocument();
  });

  it('shows warning for high CLS', () => {
    const metrics = createMockMetrics({
      timing: {
        fcp: 1000,
        lcp: 2000,
        fid: 50,
        cls: 0.15,
      },
    });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('Layout shifts detected')).toBeInTheDocument();
  });

  it('shows multiple recommendations when multiple issues exist', () => {
    const metrics = createMockMetrics({
      fps: 25,
      timing: {
        fcp: 2500,
        lcp: 3000,
        fid: 150,
        cls: 0.15,
      },
    });
    const { getByText } = render(
      <PerformanceRecommendations metrics={metrics} />
    );
    expect(getByText('Low frame rate detected')).toBeInTheDocument();
    expect(getByText('Slow First Contentful Paint')).toBeInTheDocument();
    expect(getByText('Poor Largest Contentful Paint')).toBeInTheDocument();
    expect(getByText('High First Input Delay')).toBeInTheDocument();
    expect(getByText('Layout shifts detected')).toBeInTheDocument();
  });
});
