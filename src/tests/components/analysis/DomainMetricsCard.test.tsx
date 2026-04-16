import React from 'react';
import { render, screen } from '@testing-library/react';
import { DomainMetricsCard } from '../../../components/analysis/DomainMetricsCard';
import { DomainMetrics } from '../../../types/domain';

describe('DomainMetricsCard', () => {
  const mockMetrics: DomainMetrics = {
    stability: 0.85,
    complexity: 0.3,
    coverage: 0.75
  };

  it('renders metrics with correct formatting', () => {
    render(<DomainMetricsCard metrics={mockMetrics} />);

    expect(screen.getByText('85%')).toHaveClass('text-green-500');
    expect(screen.getByText('30%')).toHaveClass('text-green-500'); // Inverted for complexity
    expect(screen.getByText('75%')).toHaveClass('text-yellow-500');
  });

  it('displays custom title when provided', () => {
    render(<DomainMetricsCard metrics={mockMetrics} title="Custom Title" />);
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
  });

  it('shows trends when enabled', () => {
    render(<DomainMetricsCard metrics={mockMetrics} showTrends={true} />);
    
    const trends = screen.getAllByText(/[→↑↓]/);
    expect(trends).toHaveLength(3);
  });

  it('does not show trends by default', () => {
    render(<DomainMetricsCard metrics={mockMetrics} />);
    
    const trends = screen.queryAllByText(/[→↑↓]/);
    expect(trends).toHaveLength(0);
  });

  it('renders all metric labels', () => {
    render(<DomainMetricsCard metrics={mockMetrics} />);
    
    expect(screen.getByText('Stability')).toBeInTheDocument();
    expect(screen.getByText('Complexity')).toBeInTheDocument();
    expect(screen.getByText('Coverage')).toBeInTheDocument();
  });
}); 