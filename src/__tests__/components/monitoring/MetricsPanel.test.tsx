import { render, screen } from '../core/test-utils';
import React from 'react';
;
import { MetricsPanel } from '../../../components/monitoring/MetricsPanel';
import { MonitoringEvent, ChartData } from '../../../types/monitoring';
import { describe, it, expect, vi } from 'vitest';

// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="line-chart" />
}));

describe('MetricsPanel', () => {
  const mockEvents: MonitoringEvent[] = [
    {
      type: 'metric',
      data: { name: 'memory_usage', value: 0.8 },
      timestamp: Date.now(),
      sessionId: 'test-session'
    },
    {
      type: 'metric',
      data: { name: 'cpu_usage', value: 0.6 },
      timestamp: Date.now(),
      sessionId: 'test-session'
    }
  ];

  const mockChartData: ChartData = {
    labels: ['10:00', '10:01'],
    datasets: [
      {
        label: 'Memory Usage',
        data: [0.7, 0.8],
        borderColor: 'rgb(59, 130, 246)'
      },
      {
        label: 'CPU Usage',
        data: [0.5, 0.6],
        borderColor: 'rgb(16, 185, 129)'
      }
    ]
  };

  it('renders metrics chart', () => {
    render(<MetricsPanel data={mockChartData} events={mockEvents} />);

    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
  });

  it('displays current metric values', () => {
    render(<MetricsPanel data={mockChartData} events={mockEvents} />);

    expect(screen.getByText('80.0%')).toBeInTheDocument(); // Memory usage
    expect(screen.getByText('60.0%')).toBeInTheDocument(); // CPU usage
  });

  it('handles missing metric values', () => {
    render(<MetricsPanel data={mockChartData} events={[]} />);

    expect(screen.getByText('0.0%')).toBeInTheDocument();
  });
}); 