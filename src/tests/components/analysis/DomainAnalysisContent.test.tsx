import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DomainAnalysisContent } from '../../../components/analysis/DomainAnalysisContent';
import { DomainAnalysis } from '../../../types/domain';

describe('DomainAnalysisContent', () => {
  const mockAnalysis: DomainAnalysis = {
    nodes: [
      {
        id: 'domain1',
        name: 'Domain 1',
        type: 'core',
        attributes: { stability: 0.8, complexity: 0.5 },
        metrics: { maintainability: 0.75, coupling: 0.3, cohesion: 0.8 }
      },
      {
        id: 'domain2',
        name: 'Domain 2',
        type: 'supporting',
        attributes: { stability: 0.6, complexity: 0.7 },
        metrics: { maintainability: 0.65, coupling: 0.4, cohesion: 0.7 }
      }
    ],
    patterns: [],
    antiPatterns: [],
    metrics: {
      stability: { overall: 0.7, trend: 0.1, components: {} },
      coupling: { afferent: 2, efferent: 3, instability: 0.4, abstractness: 0.5, distance: 0.3 },
      cohesion: { conceptual: 0.8, structural: 0.7, semantic: 0.9, overall: 0.8 },
      complexity: { cyclomatic: 5, cognitive: 3, halstead: 20, maintainability: 0.7 },
      quality: { reliability: 0.8, maintainability: 0.7, testability: 0.75, reusability: 0.7 },
      evolution: { changeFrequency: 0.2, growthRate: 0.1, ageInDays: 30, lastModified: '2024-01-15T12:00:00Z' }
    },
    timestamp: '2024-01-15T12:00:00Z'
  };

  it('renders all tabs', () => {
    render(<DomainAnalysisContent analysis={mockAnalysis} view="grid" />);

    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Domains')).toBeInTheDocument();
    expect(screen.getByText('Detailed Metrics')).toBeInTheDocument();
  });

  it('switches between tabs', () => {
    render(<DomainAnalysisContent analysis={mockAnalysis} view="grid" />);

    fireEvent.click(screen.getByText('Domains'));
    expect(screen.getByText('Domain 1')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Detailed Metrics'));
    expect(screen.getByText('Detailed Metrics')).toBeInTheDocument();
  });

  it('filters domains correctly', () => {
    render(
      <DomainAnalysisContent
        analysis={mockAnalysis}
        view="grid"
        filter="core"
      />
    );

    fireEvent.click(screen.getByText('Domains'));
    expect(screen.getByText('Domain 1')).toBeInTheDocument();
    expect(screen.queryByText('Domain 2')).not.toBeInTheDocument();
  });

  it('sorts domains correctly', () => {
    const { rerender } = render(
      <DomainAnalysisContent
        analysis={mockAnalysis}
        view="grid"
        sort="stability"
      />
    );

    fireEvent.click(screen.getByText('Domains'));
    const domains = screen.getAllByRole('row');
    expect(domains[1]).toHaveTextContent('Domain 1'); // First domain after header
    
    rerender(
      <DomainAnalysisContent
        analysis={mockAnalysis}
        view="grid"
        sort="complexity"
      />
    );
    
    const sortedDomains = screen.getAllByRole('row');
    expect(sortedDomains[1]).toHaveTextContent('Domain 2');
  });

  it('switches between views', () => {
    const { rerender } = render(
      <DomainAnalysisContent
        analysis={mockAnalysis}
        view="grid"
      />
    );

    fireEvent.click(screen.getByText('Domains'));
    expect(screen.getByRole('grid')).toBeInTheDocument();

    rerender(
      <DomainAnalysisContent
        analysis={mockAnalysis}
        view="graph"
      />
    );

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(screen.getByTestId('domain-relationship-graph')).toBeInTheDocument();
  });
}); 