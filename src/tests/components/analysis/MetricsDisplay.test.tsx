import React from 'react';
import { render, screen } from '@testing-library/react';
import { MetricsDisplay } from '../../../components/analysis/MetricsDisplay';
import { DomainMetrics, CognitiveMetrics } from '../../../types/domain';

describe('MetricsDisplay', () => {
  const mockDomainMetrics: DomainMetrics = {
    stability: 0.85,
    cohesion: 0.75,
    coupling: 0.3,
    complexity: 0.4,
    coverage: 0.9
  };

  const mockCognitiveMetrics: CognitiveMetrics = {
    clarity: 0.85,
    consistency: 0.75,
    adaptability: 0.9,
    rationality: 0.8,
    awareness: 0.7
  };

  it('renders section titles', () => {
    render(
      <MetricsDisplay
        domainMetrics={mockDomainMetrics}
        cognitiveMetrics={mockCognitiveMetrics}
      />
    );
    
    expect(screen.getByText('System Health Overview')).toBeInTheDocument();
    expect(screen.getByText('Domain Metrics')).toBeInTheDocument();
    expect(screen.getByText('Cognitive Metrics')).toBeInTheDocument();
  });

  it('displays all domain metrics', () => {
    render(
      <MetricsDisplay
        domainMetrics={mockDomainMetrics}
        cognitiveMetrics={mockCognitiveMetrics}
      />
    );
    
    expect(screen.getByText('85%')).toBeInTheDocument(); // Stability
    expect(screen.getByText('75%')).toBeInTheDocument(); // Cohesion
    expect(screen.getByText('70%')).toBeInTheDocument(); // Inverse of Coupling
    expect(screen.getByText('60%')).toBeInTheDocument(); // Inverse of Complexity
  });

  it('displays all cognitive metrics', () => {
    render(
      <MetricsDisplay
        domainMetrics={mockDomainMetrics}
        cognitiveMetrics={mockCognitiveMetrics}
      />
    );
    
    expect(screen.getByText('85%')).toBeInTheDocument(); // Clarity
    expect(screen.getByText('75%')).toBeInTheDocument(); // Consistency
    expect(screen.getByText('90%')).toBeInTheDocument(); // Adaptability
    expect(screen.getByText('80%')).toBeInTheDocument(); // Rationality
  });

  it('calculates and displays overall health score', () => {
    render(
      <MetricsDisplay
        domainMetrics={mockDomainMetrics}
        cognitiveMetrics={mockCognitiveMetrics}
      />
    );

    // Calculate expected health score
    const domainScore = (
      mockDomainMetrics.stability * 0.3 +
      mockDomainMetrics.cohesion * 0.3 +
      (1 - mockDomainMetrics.coupling) * 0.2 +
      (1 - mockDomainMetrics.complexity) * 0.2
    );

    const cognitiveScore = (
      mockCognitiveMetrics.clarity * 0.2 +
      mockCognitiveMetrics.consistency * 0.2 +
      mockCognitiveMetrics.adaptability * 0.2 +
      mockCognitiveMetrics.rationality * 0.2 +
      mockCognitiveMetrics.awareness * 0.2
    );

    const expectedScore = Math.round((domainScore * 0.6 + cognitiveScore * 0.4) * 100);
    
    expect(screen.getByText(`Overall Health: ${expectedScore}%`)).toBeInTheDocument();
  });

  it('applies correct color classes based on values', () => {
    const { container } = render(
      <MetricsDisplay
        domainMetrics={mockDomainMetrics}
        cognitiveMetrics={mockCognitiveMetrics}
      />
    );
    
    // High values (>= 0.8) should be emerald
    expect(container.querySelector('.text-emerald-600')).toBeInTheDocument();
    expect(container.querySelector('.bg-emerald-50')).toBeInTheDocument();
    
    // Medium values (>= 0.6) should be amber
    expect(container.querySelector('.text-amber-600')).toBeInTheDocument();
    expect(container.querySelector('.bg-amber-50')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <MetricsDisplay
        domainMetrics={mockDomainMetrics}
        cognitiveMetrics={mockCognitiveMetrics}
        className="custom-class"
      />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });
}); 