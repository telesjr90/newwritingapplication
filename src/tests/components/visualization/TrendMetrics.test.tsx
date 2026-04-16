import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TrendMetrics } from '../../../components/visualization/TrendMetrics';
import { usePerformanceMonitor } from '../../../hooks/usePerformanceMonitor';

vi.mock('../../../hooks/usePerformanceMonitor', () => ({
  usePerformanceMonitor: vi.fn()
}));

vi.mock('react-chartjs-2', () => ({
  Bar: () => null
}));

describe('TrendMetrics', () => {
  const mockMetrics = {
    performance: 85,
    reliability: 90,
    security: 95
  };

  beforeEach(() => {
    vi.clearAllMocks();
    usePerformanceMonitor.mockImplementation(() => ({
      metrics: mockMetrics
    }));
  });

  it('renders all metric categories', () => {
    render(<TrendMetrics />);
    expect(screen.getByText('Performance')).toBeInTheDocument();
    expect(screen.getByText('Reliability')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
  });

  it('displays correct metric values', () => {
    render(<TrendMetrics />);
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(screen.getByText('95%')).toBeInTheDocument();
  });

  it('handles empty metrics gracefully', () => {
    usePerformanceMonitor.mockImplementation(() => ({
      metrics: {}
    }));

    render(<TrendMetrics />);
    expect(screen.getByText('N/A')).toBeInTheDocument();
  });

  it('applies correct color coding based on metric values', () => {
    const lowMetrics = {
      performance: 45,
      reliability: 55,
      security: 35
    };

    usePerformanceMonitor.mockImplementation(() => ({
      metrics: lowMetrics
    }));

    render(<TrendMetrics />);
    const performanceValue = screen.getByText('45%');
    expect(performanceValue).toHaveClass('text-red-500');
  });
}); 