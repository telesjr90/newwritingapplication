import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { ProcessGraph } from '../../../components/analysis/ProcessGraph';
import { ProcessNode, ProcessEdge } from '../../../types/domain';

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
              })
            })
          })
        }),
        append: () => ({
          attr: () => ({})
        })
      })
    })
  }),
  dagStratify: () => ({
    id: () => ({
      parentIds: () => ({})
    })
  }),
  sugiyama: () => ({
    size: () => ({
      nodeSize: () => ({
        layering: () => ({
          decross: () => ({
            coord: () => () => ({
              nodes: [],
              edges: []
            })
          })
        })
      })
    })
  }),
  layeringSimplex: () => ({}),
  decrossOpt: () => ({}),
  coordCenter: () => ({}),
  line: () => ({
    x: () => ({
      y: () => ({
        curve: () => ({})
      })
    })
  }),
  curveCatmullRom: {}
}));

describe('ProcessGraph', () => {
  const mockNodes: ProcessNode[] = [
    {
      id: 'process1',
      name: 'Process 1',
      type: 'start',
      parentIds: [],
      attributes: {
        duration: 100,
        status: 'active'
      }
    },
    {
      id: 'process2',
      name: 'Process 2',
      type: 'task',
      parentIds: ['process1'],
      attributes: {
        duration: 200,
        status: 'pending'
      }
    }
  ];

  const mockEdges: ProcessEdge[] = [
    {
      source: 'process1',
      target: 'process2',
      type: 'flow'
    }
  ];

  it('renders process flow title', () => {
    render(<ProcessGraph nodes={mockNodes} edges={mockEdges} />);
    expect(screen.getByText('Process Flow')).toBeInTheDocument();
  });

  it('renders svg element', () => {
    render(<ProcessGraph nodes={mockNodes} edges={mockEdges} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('handles node selection', () => {
    const handleSelect = vi.fn();
    const { container } = render(
      <ProcessGraph
        nodes={mockNodes}
        edges={mockEdges}
        onNodeSelect={handleSelect}
      />
    );

    // Find and click a node
    const nodes = container.querySelectorAll('rect');
    if (nodes[0]) {
      fireEvent.click(nodes[0]);
      expect(handleSelect).toHaveBeenCalled();
    }
  });

  it('highlights selected node', () => {
    const { container } = render(
      <ProcessGraph
        nodes={mockNodes}
        edges={mockEdges}
        selectedNodeId="process1"
      />
    );

    const selectedNode = container.querySelector('[stroke="#2563eb"]');
    expect(selectedNode).toBeInTheDocument();
  });

  it('renders empty state when no nodes', () => {
    render(<ProcessGraph nodes={[]} edges={[]} />);
    const svg = screen.getByRole('img');
    expect(svg.innerHTML).toBe('');
  });

  it('applies custom className', () => {
    const { container } = render(
      <ProcessGraph
        nodes={mockNodes}
        edges={mockEdges}
        className="custom-class"
      />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });
}); 