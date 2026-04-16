import { render, screen } from '../core/test-utils';
import React from 'react';
;
import { LogTrendChart } from '../../../components/observability/LogTrendChart';
import { LogLevel } from '../../../services/logging';

// Mock Chart.js
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: { data: any; options: any }) => (
    <div data-testid="line-chart" data-chart={JSON.stringify({ data, options })} />
  )
}));

describe('LogTrendChart', () => {
  const mockLogs = [
    {
      timestamp: Date.now(),
      level: LogLevel.ERROR
    },
    {
      timestamp: Date.now() - 1000,
      level: LogLevel.INFO
    },
    {
      timestamp: Date.now() - 2000,
      level: LogLevel.WARN
    },
    {
      timestamp: Date.now() - 3000,
      level: LogLevel.DEBUG
    }
  ];

  it('renders chart with correct title', () => {
    render(<LogTrendChart logs={mockLogs} timeRange="1h" />);
    expect(screen.getByText('Log Trends')).toBeInTheDocument();
  });

  it('creates correct data structure for chart', () => {
    render(<LogTrendChart logs={mockLogs} timeRange="1h" />);
    
    const chart = screen.getByTestId('line-chart');
    const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');

    // Check datasets structure
    expect(chartData.data.datasets).toHaveLength(4); // One for each log level
    expect(chartData.data.datasets.map((d: any) => d.label)).toEqual([
      'ERROR',
      'WARN',
      'INFO',
      'DEBUG'
    ]);
  });

  it('applies correct colors for each log level', () => {
    render(<LogTrendChart logs={mockLogs} timeRange="1h" />);
    
    const chart = screen.getByTestId('line-chart');
    const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');

    // Check colors
    const errorDataset = chartData.data.datasets.find((d: any) => d.label === 'ERROR');
    const warnDataset = chartData.data.datasets.find((d: any) => d.label === 'WARN');
    const infoDataset = chartData.data.datasets.find((d: any) => d.label === 'INFO');
    const debugDataset = chartData.data.datasets.find((d: any) => d.label === 'DEBUG');

    expect(errorDataset.borderColor).toContain('239, 68, 68'); // Red
    expect(warnDataset.borderColor).toContain('245, 158, 11'); // Orange
    expect(infoDataset.borderColor).toContain('59, 130, 246'); // Blue
    expect(debugDataset.borderColor).toContain('107, 114, 128'); // Gray
  });

  it('handles different time ranges correctly', () => {
    const { rerender } = render(<LogTrendChart logs={mockLogs} timeRange="1h" />);
    
    let chart = screen.getByTestId('line-chart');
    let chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
    const hourLabelsLength = chartData.data.labels.length;

    // Test 24h range
    rerender(<LogTrendChart logs={mockLogs} timeRange="24h" />);
    chart = screen.getByTestId('line-chart');
    chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
    
    // Should still have same number of data points (20) but different time span
    expect(chartData.data.labels.length).toBe(hourLabelsLength);
  });

  it('handles empty logs array', () => {
    render(<LogTrendChart logs={[]} timeRange="1h" />);
    
    const chart = screen.getByTestId('line-chart');
    const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');

    // Should still create datasets but with zero values
    expect(chartData.data.datasets).toHaveLength(4);
    expect(chartData.data.datasets[0].data.every((v: number) => v === 0)).toBe(true);
  });

  it('configures chart options correctly', () => {
    render(<LogTrendChart logs={mockLogs} timeRange="1h" />);
    
    const chart = screen.getByTestId('line-chart');
    const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');

    // Check chart options
    expect(chartData.options.responsive).toBe(true);
    expect(chartData.options.scales.y.beginAtZero).toBe(true);
    expect(chartData.options.scales.y.stacked).toBe(true);
    expect(chartData.options.plugins.tooltip.mode).toBe('index');
    expect(chartData.options.plugins.tooltip.intersect).toBe(false);
  });

  it('updates chart when logs change', () => {
    const { rerender } = render(<LogTrendChart logs={mockLogs} timeRange="1h" />);
    
    const initialChart = screen.getByTestId('line-chart');
    const initialData = JSON.parse(initialChart.getAttribute('data-chart') || '{}');

    // Add a new log
    const newLogs = [
      ...mockLogs,
      {
        timestamp: Date.now(),
        level: LogLevel.ERROR
      }
    ];

    rerender(<LogTrendChart logs={newLogs} timeRange="1h" />);
    
    const updatedChart = screen.getByTestId('line-chart');
    const updatedData = JSON.parse(updatedChart.getAttribute('data-chart') || '{}');

    // Data should be different after update
    expect(updatedData).not.toEqual(initialData);
  });
}); 