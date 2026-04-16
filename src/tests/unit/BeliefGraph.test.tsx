import { render, fireEvent, screen } from '@testing-library/react';
import { BeliefGraph } from '../../components/analysis/BeliefGraph';

describe('BeliefGraph Component', () => {
  const mockData = {
    nodes: [
      { id: 'n1', label: 'Node 1' },
      { id: 'n2', label: 'Node 2' }
    ],
    edges: [
      { id: 'e1', from: 'n1', to: 'n2' }
    ]
  };

  test('renders graph with data', () => {
    const { container } = render(
      <BeliefGraph
        data={mockData}
        width={800}
        height={600}
        options={{
          enableZoom: true,
          clustering: false
        }}
      />
    );

    expect(container.querySelector('.belief-graph')).toBeInTheDocument();
    expect(container.querySelectorAll('.node')).toHaveLength(2);
    expect(container.querySelectorAll('.edge')).toHaveLength(1);
  });

  test('handles zoom controls', () => {
    const { container } = render(
      <BeliefGraph
        data={mockData}
        width={800}
        height={600}
        options={{ enableZoom: true }}
      />
    );

    const zoomIn = container.querySelector('.zoom-in');
    const zoomOut = container.querySelector('.zoom-out');

    fireEvent.click(zoomIn!);
    fireEvent.click(zoomOut!);

    // Verify zoom level changed
    const graph = container.querySelector('.belief-graph');
    expect(graph).toHaveStyle('transform: scale(1)');
  });

  test('supports clustering', () => {
    const { container } = render(
      <BeliefGraph
        data={mockData}
        width={800}
        height={600}
        options={{ clustering: true }}
      />
    );

    const toggleCluster = container.querySelector('.cluster-toggle');
    fireEvent.click(toggleCluster!);

    // Verify clusters formed
    expect(container.querySelectorAll('.cluster')).toHaveLength(1);
  });

  test('handles node click events', () => {
    const onNodeClick = jest.fn();
    
    render(
      <BeliefGraph
        data={mockData}
        width={800}
        height={600}
        onNodeClick={onNodeClick}
      />
    );

    const node = screen.getByTestId('node-n1');
    fireEvent.click(node);

    expect(onNodeClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'n1' })
    );
  });

  test('exports graph image', async () => {
    const { container } = render(
      <BeliefGraph
        data={mockData}
        width={800}
        height={600}
      />
    );

    const exportButton = container.querySelector('.export-button');
    fireEvent.click(exportButton!);

    // Verify export dialog appears
    expect(screen.getByText('Export Graph')).toBeInTheDocument();
    
    // Choose PNG format
    fireEvent.click(screen.getByText('PNG'));
    
    // Verify download triggered
    expect(document.querySelector('a[download]')).toBeInTheDocument();
  });
}); 