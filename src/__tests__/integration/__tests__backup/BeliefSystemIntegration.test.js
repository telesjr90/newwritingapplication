import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BeliefSystem } from '../../models/BeliefSystem';
import { BeliefNode } from '../../models/BeliefNode';
import { BeliefEdge } from '../../models/BeliefEdge';
import { BeliefAnalyzer } from '../../services/BeliefAnalyzer';

describe('Belief System Integration Tests', () => {
  let beliefSystem;
  let analyzer;

  beforeEach(() => {
    beliefSystem = new BeliefSystem();
    analyzer = new BeliefAnalyzer();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should create and analyze belief networks', async () => {
    const node1 = new BeliefNode('belief1', { confidence: 0.8 });
    const node2 = new BeliefNode('belief2', { confidence: 0.6 });
    const edge = new BeliefEdge(node1, node2, { strength: 0.7 });

    beliefSystem.addNode(node1);
    beliefSystem.addNode(node2);
    beliefSystem.addEdge(edge);

    const analysis = await analyzer.analyzeNetwork(beliefSystem);

    expect(analysis.coherence).toBeGreaterThan(0);
    expect(analysis.stability).toBeGreaterThan(0);
    expect(analysis.conflicts).toHaveLength(0);
  });

  it('should detect belief conflicts', async () => {
    const node1 = new BeliefNode('belief1', { confidence: 0.9, value: true });
    const node2 = new BeliefNode('belief2', { confidence: 0.8, value: false });
    const edge = new BeliefEdge(node1, node2, { strength: 0.9, type: 'supports' });

    beliefSystem.addNode(node1);
    beliefSystem.addNode(node2);
    beliefSystem.addEdge(edge);

    const analysis = await analyzer.analyzeNetwork(beliefSystem);

    expect(analysis.conflicts).toHaveLength(1);
    expect(analysis.conflicts[0]).toEqual({
      nodes: [node1, node2],
      severity: expect.any(Number),
      type: 'logical_contradiction'
    });
  });

  it('should propagate belief updates', async () => {
    const node1 = new BeliefNode('belief1', { confidence: 0.7 });
    const node2 = new BeliefNode('belief2', { confidence: 0.6 });
    const node3 = new BeliefNode('belief3', { confidence: 0.5 });

    beliefSystem.addNode(node1);
    beliefSystem.addNode(node2);
    beliefSystem.addNode(node3);

    beliefSystem.addEdge(new BeliefEdge(node1, node2, { strength: 0.8 }));
    beliefSystem.addEdge(new BeliefEdge(node2, node3, { strength: 0.6 }));

    const updateSpy = vi.spyOn(beliefSystem, 'propagateUpdate');
    
    await beliefSystem.updateNode(node1, { confidence: 0.9 });

    expect(updateSpy).toHaveBeenCalledTimes(3);
    expect(node2.confidence).toBeGreaterThan(0.6);
    expect(node3.confidence).toBeGreaterThan(0.5);
  });

  it('should handle circular dependencies', async () => {
    const node1 = new BeliefNode('belief1', { confidence: 0.7 });
    const node2 = new BeliefNode('belief2', { confidence: 0.7 });
    const node3 = new BeliefNode('belief3', { confidence: 0.7 });

    beliefSystem.addNode(node1);
    beliefSystem.addNode(node2);
    beliefSystem.addNode(node3);

    beliefSystem.addEdge(new BeliefEdge(node1, node2, { strength: 0.8 }));
    beliefSystem.addEdge(new BeliefEdge(node2, node3, { strength: 0.8 }));
    beliefSystem.addEdge(new BeliefEdge(node3, node1, { strength: 0.8 }));

    const analysis = await analyzer.analyzeNetwork(beliefSystem);

    expect(analysis.cycles).toHaveLength(1);
    expect(analysis.stability).toBeLessThan(1);
  });
});
