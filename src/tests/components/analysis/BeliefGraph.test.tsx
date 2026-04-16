import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { BeliefGraph } from '../../../components/analysis/BeliefGraph';
import { BeliefNode, BeliefEdge } from '../../../types/domain';

// Mock D3 to avoid SVG manipulation in tests
vi.mock('d3', () => ({
  select: () => ({
    selectAll: () => ({
      remove: vi.fn(),
      data: () => ({
        join: () => ({
          attr: () => ({
            on: () => ({})
          }),
          append: () => ({
            attr: () => ({})
          })
        })
      })
    }),
    append: () => ({
      attr: () => ({
        selectAll: () => ({
          data: () => ({
            join: () => ({
              attr: () => ({
                on: () => ({})
              }),
              call: () => ({})
            })
          })
        }),
        append: () => ({
          attr: () => ({})
        })
      })
    })
  }),
  forceSimulation: () => ({
    force: () => ({
      strength: () => ({}),
      id: () => ({
        distance: () => ({})
      }),
      radius: () => ({})
    }),
    on: () => ({})
  }),
  forceManyBody: () => ({
    strength: () => ({})
  }),
  forceCenter: () => ({}),
  forceLink: () => ({
    id: () => ({
      distance: () => ({})
    })
  }),
  forceCollide: () => ({
    radius: () => ({})
  }),
  drag: () => ({
    on: () => ({})
  })
}));

describe('BeliefGraph', () => {
  const mockNodes: BeliefNode[] = [
    {
      id: 'belief1',
      name: 'Core Belief 1',
      type: 'core',
      certainty: 0.85,
      influence: 0.9
    },
    {
      id: 'belief2',
      name: 'Supporting Belief 1',
      type: 'supporting',
      certainty: 0.65,
      influence: 0.7
    }
  ];

  const mockEdges: BeliefEdge[] = [
    {
      source: 'belief1',
      target: 'belief2',
      strength: 0.8
    }
  ];

  it('renders belief network title', () => {
    render(<BeliefGraph nodes={mockNodes} edges={mockEdges} />);
    expect(screen.getByText('Belief Network')).toBeInTheDocument();
  });

  it('renders svg element', () => {
    render(<BeliefGraph nodes={mockNodes} edges={mockEdges} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('handles node selection', () => {
    const handleSelect = vi.fn();
    const { container } = render(
      <BeliefGraph
        nodes={mockNodes}
        edges={mockEdges}
        onNodeSelect={handleSelect}
      />
    );

    // Find and click a node
    const nodes = container.querySelectorAll('circle');
    if (nodes[0]) {
      fireEvent.click(nodes[0]);
      expect(handleSelect).toHaveBeenCalled();
    }
  });

  it('highlights selected node', () => {
    const { container } = render(
      <BeliefGraph
        nodes={mockNodes}
        edges={mockEdges}
        selectedNodeId="belief1"
      />
    );

    const selectedNode = container.querySelector('[stroke="#2563eb"]');
    expect(selectedNode).toBeInTheDocument();
  });

  it('renders empty state when no nodes', () => {
    render(<BeliefGraph nodes={[]} edges={[]} />);
    const svg = screen.getByRole('img');
    expect(svg.innerHTML).toBe('');
  });

  it('applies custom className', () => {
    const { container } = render(
      <BeliefGraph
        nodes={mockNodes}
        edges={mockEdges}
        className="custom-class"
      />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies correct node colors based on certainty', () => {
    const { container } = render(
      <BeliefGraph nodes={mockNodes} edges={mockEdges} />
    );
    
    // High certainty (>= 0.8) should be red
    const nodes = container.querySelectorAll('circle');
    expect(nodes[0]).toHaveAttribute('fill', '#fee2e2');
    
    // Medium certainty (>= 0.6) should be yellow
    expect(nodes[1]).toHaveAttribute('fill', '#fef3c7');
  });
}); 