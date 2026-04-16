import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrendComparison } from '../../../components/visualization/TrendComparison';
import { usePerformanceMonitor } from '../../../hooks/usePerformanceMonitor';
import { monitoringService } from '../../../services/monitoring';

vi.mock('../../../services/monitoring');
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
  usePerformanceMonitor: vi.fn()
}));

vi.mock('react-chartjs-2', () => ({
  Line: () => null
}));

describe('TrendComparison', () => {
  const mockData = {
    labels: ['Week 1', 'Week 2', 'Week 3'],
    datasets: [
      {
        label: 'Current',
        data: [85, 88, 92],
        borderColor: '#4CAF50',
        tension: 0.1
      },
      {
        label: 'Previous',
        data: [80, 82, 85],
        borderColor: '#2196F3',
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
        text: 'Performance Comparison'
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
    vi.clearAllMocks();
    usePerformanceMonitor.mockImplementation(() => ({
      data: mockData,
      options: mockOptions,
      onSelect: vi.fn()
    }));
  });

  it('renders comparison chart with correct data', () => {
    render(<TrendComparison />);
    expect(screen.getByTestId('trend-comparison')).toBeInTheDocument();
  });

  it('displays both current and previous datasets', () => {
    render(<TrendComparison />);
    expect(screen.getByText('Current')).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeInTheDocument();
  });

  it('handles data updates', () => {
    const { rerender } = render(<TrendComparison />);
    
    const updatedData = {
      ...mockData,
      datasets: [
        {
          ...mockData.datasets[0],
          data: [90, 92, 95]
        },
        mockData.datasets[1]
      ]
    };

    usePerformanceMonitor.mockImplementation(() => ({
      data: updatedData,
      options: mockOptions,
      onSelect: vi.fn()
    }));

    rerender(<TrendComparison />);
    expect(screen.getByTestId('trend-comparison')).toBeInTheDocument();
  });

  it('handles empty data gracefully', () => {
    usePerformanceMonitor.mockImplementation(() => ({
      data: { labels: [], datasets: [] },
      options: mockOptions,
      onSelect: vi.fn()
    }));

    render(<TrendComparison />);
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });
}); 