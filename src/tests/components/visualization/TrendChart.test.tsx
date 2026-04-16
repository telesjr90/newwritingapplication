import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrendChart } from '../../../components/visualization/TrendChart';
import { usePerformanceMonitor } from '../../../hooks/usePerformanceMonitor';
import { monitoringService } from '../../../services/monitoring';

vi.mock('../../../services/monitoring');
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
  usePerformanceMonitor: vi.fn()
}));

vi.mock('react-chartjs-2', () => ({
  Line: () => null
}));

describe('TrendChart', () => {
  const mockData = {
    labels: ['Jan', 'Feb', 'Mar'],
    datasets: [
      {
        label: 'Performance',
        data: [75, 82, 90],
        borderColor: '#4CAF50',
        tension: 0.1
      }
    ]
  };

  const mockOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const
      },
      title: {
        display: true,
        text: 'Performance Trends'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100
      }
    }
  };

  beforeEach(() => {
    const mockSelect = vi.fn();
    
    vi.clearAllMocks();
    
    usePerformanceMonitor.mockImplementation(() => ({
      data: mockData,
      options: mockOptions,
      onSelect: mockSelect
    }));
  });

  it('renders chart with correct data', () => {
    render(<TrendChart />);
    expect(screen.getByTestId('trend-chart')).toBeInTheDocument();
  });

  it('handles data updates', () => {
    const { rerender } = render(<TrendChart />);
    
    const updatedData = {
      ...mockData,
      datasets: [{
        ...mockData.datasets[0],
        data: [80, 85, 95]
      }]
    };

    usePerformanceMonitor.mockImplementation(() => ({
      data: updatedData,
      options: mockOptions,
      onSelect: vi.fn()
    }));

    rerender(<TrendChart />);
    expect(screen.getByTestId('trend-chart')).toBeInTheDocument();
  });

  it('handles empty data gracefully', () => {
    usePerformanceMonitor.mockImplementation(() => ({
      data: { labels: [], datasets: [] },
      options: mockOptions,
      onSelect: vi.fn()
    }));

    render(<TrendChart />);
    expect(screen.getByTestId('trend-chart')).toBeInTheDocument();
  });
}); 