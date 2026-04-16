import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DomainAnalysisContainer } from '../../../components/analysis/DomainAnalysisContainer';
import { Domain, DomainType } from '../../../types/domain';

// Mock child components
jest.mock('../../../components/analysis/DomainAnalysisHeader', () => ({
  DomainAnalysisHeader: () => <div data-testid="domain-header" />
}));

jest.mock('../../../components/analysis/DomainAnalysisToolbar', () => ({
  DomainAnalysisToolbar: () => <div data-testid="domain-toolbar" />
}));

jest.mock('../../../components/analysis/DomainRelationshipGraph', () => ({
  DomainRelationshipGraph: () => <div data-testid="domain-graph" />
}));

jest.mock('../../../components/analysis/DomainMetricsCard', () => ({
  DomainMetricsCard: () => <div data-testid="metrics-card" />
}));

jest.mock('../../../components/analysis/DomainMetricsChart', () => ({
  DomainMetricsChart: () => <div data-testid="metrics-chart" />
}));

describe('DomainAnalysisContainer', () => {
  const mockDomain: Domain = {
    id: 'domain-1',
    name: 'Test Domain',
    type: DomainType.CORE,
    metrics: {
      stability: 0.8,
      complexity: 0.3,
      coverage: 0.9
    },
    relationships: []
  };

  const mockRelatedDomains: Domain[] = [
    {
      id: 'domain-2',
      name: 'Related Domain',
      type: DomainType.SUPPORTING,
      metrics: {
        stability: 0.7,
        complexity: 0.4,
        coverage: 0.8
      },
      relationships: []
    }
  ];

  const mockHistoricalMetrics = [
    mockDomain.metrics,
    mockDomain.metrics,
    mockDomain.metrics
  ];

  const mockProps = {
    domain: mockDomain,
    relatedDomains: mockRelatedDomains,
    historicalMetrics: mockHistoricalMetrics,
    onRefresh: jest.fn(),
    onExport: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all child components', () => {
    render(<DomainAnalysisContainer {...mockProps} />);

    expect(screen.getByTestId('domain-header')).toBeInTheDocument();
    expect(screen.getByTestId('domain-toolbar')).toBeInTheDocument();
    expect(screen.getByTestId('domain-graph')).toBeInTheDocument();
    expect(screen.getByTestId('metrics-card')).toBeInTheDocument();
    expect(screen.getByTestId('metrics-chart')).toBeInTheDocument();
  });

  it('applies proper layout classes', () => {
    const { container } = render(<DomainAnalysisContainer {...mockProps} />);
    expect(container.firstChild).toHaveClass('space-y-6');
    const metricsContainer = screen.getByTestId('metrics-card').parentElement;
    expect(metricsContainer).toHaveClass('grid');
    expect(metricsContainer).toHaveClass('grid-cols-2');
    expect(metricsContainer).toHaveClass('gap-6');
  });

  // Note: More detailed interaction tests would be added here
  // but they require proper component mocks that expose event handlers
}); 