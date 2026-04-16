import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ImpactTimeline } from '../../../components/visualization/ImpactTimeline';
import { usePerformanceMonitor } from '../../../hooks/usePerformanceMonitor';
import { monitoringService } from '../../../services/monitoring';

vi.mock('../../../services/monitoring');
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
  usePerformanceMonitor: vi.fn()
}));

vi.mock('react-chartjs-2', () => ({
  Line: () => null
}));

describe('ImpactTimeline', () => {
  const mockTimelineData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr'],
    datasets: [
      {
        label: 'Performance Impact',
        data: [65, 75, 82, 90],
        borderColor: '#4CAF50',
        tension: 0.1
      },
      {
        label: 'User Satisfaction',
        data: [70, 72, 85, 88],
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
        text: 'Impact Over Time'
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
      timelineData: mockTimelineData,
      options: mockOptions,
      onTimelineSelect: vi.fn()
    }));
  });

  it('renders timeline with correct data', () => {
    render(<ImpactTimeline />);
    expect(screen.getByTestId('impact-timeline')).toBeInTheDocument();
  });

  it('displays performance and satisfaction metrics', () => {
    render(<ImpactTimeline />);
    expect(screen.getByText('Performance Impact')).toBeInTheDocument();
    expect(screen.getByText('User Satisfaction')).toBeInTheDocument();
  });

  it('handles data updates', () => {
    const { rerender } = render(<ImpactTimeline />);
    
    const updatedData = {
      ...mockTimelineData,
      datasets: [
        {
          ...mockTimelineData.datasets[0],
          data: [70, 80, 85, 95]
        },
        mockTimelineData.datasets[1]
      ]
    };

    usePerformanceMonitor.mockImplementation(() => ({
      timelineData: updatedData,
      options: mockOptions,
      onTimelineSelect: vi.fn()
    }));

    rerender(<ImpactTimeline />);
    expect(screen.getByTestId('impact-timeline')).toBeInTheDocument();
  });

  it('handles empty data gracefully', () => {
    usePerformanceMonitor.mockImplementation(() => ({
      timelineData: { labels: [], datasets: [] },
      options: mockOptions,
      onTimelineSelect: vi.fn()
    }));

    render(<ImpactTimeline />);
    expect(screen.getByText('No impact data available')).toBeInTheDocument();
  });

  it('handles timeline selection', () => {
    const mockSelect = vi.fn();
    usePerformanceMonitor.mockImplementation(() => ({
      timelineData: mockTimelineData,
      options: mockOptions,
      onTimelineSelect: mockSelect
    }));

    render(<ImpactTimeline />);
    const timeline = screen.getByTestId('impact-timeline');
    fireEvent.click(timeline);
    
    expect(mockSelect).toHaveBeenCalled();
  });
}); 