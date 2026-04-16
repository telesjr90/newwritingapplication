import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BeliefGraph } from '../../utils/BeliefGraph';

describe('Belief Graph', () => {
  let graph;

  beforeEach(() => {
    graph = new BeliefGraph();
  });

  afterEach(() => {
    graph.clear();
  });

  it('should add nodes', () => {
    graph.addNode('node1', { value: 'test' });
    expect(graph.hasNode('node1')).toBe(true);
    expect(graph.getNode('node1')).toEqual({ value: 'test' });
  });

  it('should add edges', () => {
    graph.addNode('node1', { value: 'test1' });
    graph.addNode('node2', { value: 'test2' });
    graph.addEdge('node1', 'node2', { weight: 1 });

    expect(graph.hasEdge('node1', 'node2')).toBe(true);
    expect(graph.getEdge('node1', 'node2')).toEqual({ weight: 1 });
  });

  it('should handle node clicks', () => {
    const onNodeClick = vi.fn();
    graph.onNodeClick(onNodeClick);

    graph.addNode('node1', { value: 'test' });
    graph.triggerNodeClick('node1');

    expect(onNodeClick).toHaveBeenCalledWith('node1', { value: 'test' });
  });

  it('should find connected nodes', () => {
    graph.addNode('node1', { value: 'test1' });
    graph.addNode('node2', { value: 'test2' });
    graph.addNode('node3', { value: 'test3' });
    
    graph.addEdge('node1', 'node2', { weight: 1 });
    graph.addEdge('node2', 'node3', { weight: 1 });

    const connected = graph.findConnectedNodes('node1');
    expect(connected).toContain('node2');
    expect(connected).toContain('node3');
  });

  it('should remove nodes and edges', () => {
    graph.addNode('node1', { value: 'test1' });
    graph.addNode('node2', { value: 'test2' });
    graph.addEdge('node1', 'node2', { weight: 1 });

    graph.removeNode('node1');

    expect(graph.hasNode('node1')).toBe(false);
    expect(graph.hasEdge('node1', 'node2')).toBe(false);
  });
});
