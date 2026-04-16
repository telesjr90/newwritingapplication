import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DomainAnalysisView } from '../../../components/analysis/DomainAnalysisView';
import { DomainNode, DomainPattern, DomainMetrics } from '../../../types/domain';

describe('DomainAnalysisView', () => {
  const mockDomains: DomainNode[] = [
    {
      id: 'domain1',
      name: 'Domain 1',
      type: 'entity',
      attributes: {
        complexity: 0.7,
        stability: 0.8,
        importance: 0.9,
        maturity: 0.7
      },
      relationships: []
    }
  ];

  const mockPatterns: DomainPattern[] = [
    {
      id: 'pattern1',
      name: 'Test Pattern',
      type: 'architectural',
      confidence: 0.8,
      affectedNodes: ['domain1'],
      description: 'Test pattern description'
    }
  ];

  const mockMetrics: DomainMetrics = {
    cohesion: 0.8,
    coupling: 0.3,
    complexity: 0.6,
    stability: 0.75,
    coverage: 0.85
  };

  it('renders all components correctly', () => {
    render(
      <DomainAnalysisView
        domains={mockDomains}
        patterns={mockPatterns}
        metrics={mockMetrics}
      />
    );

    expect(screen.getByText('Domain Metrics')).toBeInTheDocument();
    expect(screen.getByText('Detected Patterns')).toBeInTheDocument();
    expect(screen.getByText('Analysis Summary')).toBeInTheDocument();
  });

  it('displays correct summary information', () => {
    render(
      <DomainAnalysisView
        domains={mockDomains}
        patterns={mockPatterns}
        metrics={mockMetrics}
      />
    );

    expect(screen.getByText('1')).toBeInTheDocument(); // Total Domains
    expect(screen.getByText('Good')).toBeInTheDocument(); // Overall Health
  });

  it('handles domain selection', () => {
    render(
      <DomainAnalysisView
        domains={mockDomains}
        patterns={mockPatterns}
        metrics={mockMetrics}
      />
    );

    const domainElement = screen.getByText('Domain 1');
    fireEvent.click(domainElement);

    // Verify domain is selected (implementation specific)
    expect(domainElement.closest('div')).toHaveClass('selected');
  });

  it('handles pattern selection', () => {
    render(
      <DomainAnalysisView
        domains={mockDomains}
        patterns={mockPatterns}
        metrics={mockMetrics}
      />
    );

    const patternElement = screen.getByText('Test Pattern');
    fireEvent.click(patternElement);

    // Verify pattern is selected
    expect(patternElement.closest('li')).toHaveClass('border-blue-500');
  });
}); 