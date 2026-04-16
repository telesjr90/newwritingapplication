import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DomainRelationshipGraph } from '../../../components/analysis/DomainRelationshipGraph';
import { Domain, DomainType, RelationshipType } from '../../../types/domain';

// Mock ForceGraph2D as it's not compatible with Jest's DOM environment
jest.mock('react-force-graph', () => ({
  ForceGraph2D: () => <div data-testid="force-graph" />
}));

describe('DomainRelationshipGraph', () => {
  const mockDomain: Domain = {
    id: 'domain-1',
    name: 'Core Domain',
    type: DomainType.CORE,
    metrics: {
      stability: 0.8,
      complexity: 0.3,
      coverage: 0.9
    },
    relationships: [
      {
        targetId: 'domain-2',
        type: RelationshipType.DEPENDS,
        strength: 0.7
      }
    ]
  };

  const mockRelatedDomains: Domain[] = [
    {
      id: 'domain-2',
      name: 'Supporting Domain',
      type: DomainType.SUPPORTING,
      metrics: {
        stability: 0.7,
        complexity: 0.4,
        coverage: 0.8
      },
      relationships: []
    }
  ];

  const mockProps = {
    domain: mockDomain,
    relatedDomains: mockRelatedDomains,
    onNodeClick: jest.fn(),
    width: 800,
    height: 600
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the force graph', () => {
    render(<DomainRelationshipGraph {...mockProps} />);
    expect(screen.getByTestId('force-graph')).toBeInTheDocument();
  });

  it('renders within a container with proper styling', () => {
    const { container } = render(<DomainRelationshipGraph {...mockProps} />);
    const graphContainer = container.firstChild as HTMLElement;
    expect(graphContainer.className).toContain('bg-white shadow rounded-lg p-4');
  });

  // Note: More detailed interaction tests would require a more sophisticated
  // mock of ForceGraph2D that exposes its internal methods and events
}); 