import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { DomainMetrics } from '../../../components/visualization/DomainMetrics';
import type { DomainMetrics as DomainMetricsType } from '../../../types/domain';

// Mock d3
vi.mock('d3', () => ({
  select: vi.fn(() => ({
    selectAll: vi.fn(() => ({
      remove: vi.fn()
    })),
    append: vi.fn(() => ({
      attr: vi.fn().mockReturnThis(),
      style: vi.fn().mockReturnThis()
    }))
  })),
  scaleLinear: vi.fn(() => ({
    domain: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis()
  })),
  line: vi.fn(() => ({
    x: vi.fn().mockReturnThis(),
    y: vi.fn().mockReturnThis()
  })),
  area: vi.fn(() => ({
    x: vi.fn().mockReturnThis(),
    y0: vi.fn().mockReturnThis(),
    y1: vi.fn().mockReturnThis()
  }))
}));

const mockMetrics: DomainMetricsType = {
  stability: 0.8,
  complexity: 0.5,
  coverage: 0.7
};

describe('DomainMetrics', () => {
  it('renders metrics section', () => {
    render(<DomainMetrics metrics={mockMetrics} />);
    expect(screen.getByText('Domain Metrics')).toBeInTheDocument();
  });

  it('displays all metrics', () => {
    render(<DomainMetrics metrics={mockMetrics} />);
    expect(screen.getByText('Stability')).toBeInTheDocument();
    expect(screen.getByText('Complexity')).toBeInTheDocument();
    expect(screen.getByText('Coverage')).toBeInTheDocument();
  });

  it('formats metric values correctly', () => {
    render(<DomainMetrics metrics={mockMetrics} />);
    expect(screen.getByText('80%')).toBeInTheDocument(); // Stability
    expect(screen.getByText('50%')).toBeInTheDocument(); // Complexity
    expect(screen.getByText('70%')).toBeInTheDocument(); // Coverage
  });

  it('applies custom className', () => {
    const { container } = render(
      <DomainMetrics metrics={mockMetrics} className="custom-class" />
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
}); 