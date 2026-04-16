import React from 'react';
import { render, screen } from '@testing-library/react';
import { DomainMetricsChart } from '../../../components/analysis/DomainMetricsChart';
import { DomainMetrics } from '../../../types/domain';

// Mock Chart.js to avoid canvas rendering issues in tests
jest.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="line-chart" />
}));

describe('DomainMetricsChart', () => {
  const mockMetrics: DomainMetrics[] = [
    {
      stability: 0.85,
      complexity: 0.3,
      coverage: 0.75
    },
    {
      stability: 0.87,
      complexity: 0.28,
      coverage: 0.78
    },
    {
      stability: 0.9,
      complexity: 0.25,
      coverage: 0.82
    }
  ];

  it('renders the chart component', () => {
    render(
      <DomainMetricsChart
        metrics={mockMetrics}
        timeRange="week"
      />
    );
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
  });

  it('renders within a container with proper styling', () => {
    const { container } = render(
      <DomainMetricsChart
        metrics={mockMetrics}
        timeRange="week"
      />
    );
    const chartContainer = container.firstChild as HTMLElement;
    expect(chartContainer.className).toContain('bg-white shadow rounded-lg p-6');
  });

  it('applies custom height when provided', () => {
    render(
      <DomainMetricsChart
        metrics={mockMetrics}
        timeRange="week"
        height={400}
      />
    );
    const chartDiv = screen.getByTestId('line-chart').parentElement;
    expect(chartDiv).toHaveStyle({ height: '400px' });
  });
}); 