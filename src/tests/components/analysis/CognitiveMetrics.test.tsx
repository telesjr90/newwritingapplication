import React from 'react';
import { render, screen } from '@testing-library/react';
import { CognitiveMetrics } from '../../../components/analysis/CognitiveMetrics';
import { CognitiveMetrics as CognitiveMetricsType } from '../../../types/domain';

describe('CognitiveMetrics', () => {
  const mockMetrics: CognitiveMetricsType = {
    clarity: 0.85,
    consistency: 0.75,
    adaptability: 0.9,
    rationality: 0.8,
    awareness: 0.7
  };

  it('renders all metrics', () => {
    render(<CognitiveMetrics metrics={mockMetrics} />);
    
    expect(screen.getByText('Clarity')).toBeInTheDocument();
    expect(screen.getByText('Consistency')).toBeInTheDocument();
    expect(screen.getByText('Adaptability')).toBeInTheDocument();
    expect(screen.getByText('Rationality')).toBeInTheDocument();
    expect(screen.getByText('Awareness')).toBeInTheDocument();
  });

  it('formats metric values correctly', () => {
    render(<CognitiveMetrics metrics={mockMetrics} />);
    
    expect(screen.getByText('85%')).toBeInTheDocument(); // Clarity
    expect(screen.getByText('75%')).toBeInTheDocument(); // Consistency
    expect(screen.getByText('90%')).toBeInTheDocument(); // Adaptability
    expect(screen.getByText('80%')).toBeInTheDocument(); // Rationality
    expect(screen.getByText('70%')).toBeInTheDocument(); // Awareness
  });

  it('applies correct color classes based on metric values', () => {
    const { container } = render(<CognitiveMetrics metrics={mockMetrics} />);
    
    // High values (>= 0.8) should be emerald
    expect(container.querySelector('.text-emerald-600')).toBeInTheDocument();
    expect(container.querySelector('.bg-emerald-100')).toBeInTheDocument();
    
    // Medium values (>= 0.6) should be amber
    expect(container.querySelector('.text-amber-600')).toBeInTheDocument();
    expect(container.querySelector('.bg-amber-100')).toBeInTheDocument();
  });

  it('calculates overall health correctly', () => {
    render(<CognitiveMetrics metrics={mockMetrics} />);
    
    // Calculate expected overall health
    const expectedHealth = Math.round(
      (mockMetrics.clarity * 0.2 +
      mockMetrics.consistency * 0.2 +
      mockMetrics.adaptability * 0.2 +
      mockMetrics.rationality * 0.2 +
      mockMetrics.awareness * 0.2) * 100
    );
    
    expect(screen.getByText(`${expectedHealth}%`)).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <CognitiveMetrics metrics={mockMetrics} className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });
}); 