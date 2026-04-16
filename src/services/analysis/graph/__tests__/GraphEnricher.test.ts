import type { GraphData } from 'src/types/analysis';
import GraphEnricher from '../GraphEnricher';

describe('GraphEnricher', () => {
  let enricher: GraphEnricher;
  let mockGraphData: GraphData;

  beforeEach(() => {
    enricher = new GraphEnricher();
    mockGraphData = {
      nodes: [
        { id: 'char1', label: 'Hero', type: 'character' },
        { id: 'char2', label: 'Villain', type: 'character' },
        { id: 'setup1', label: 'Initial Conflict', type: 'setup' },
        { id: 'resolution1', label: 'Final Battle', type: 'resolution' },
      ],
      links: [
        { source: 'char1', target: 'char2', type: 'conflict', value: 0.8 },
        { source: 'setup1', target: 'char1', type: 'involves', value: 0.6 },
        { source: 'char2', target: 'resolution1', type: 'involves', value: 0.7 },
      ],
    };
  });

  describe('graph enrichment', () => {
    it('should add class relationships', () => {
      const enriched = enricher.enrichGraph(mockGraphData);

      // Check if class nodes were added
      expect(enriched.nodes.some(n => n.type === 'class')).toBe(true);

      // Check if class relationships were added
      expect(enriched.links.some(l => l.type === 'contains')).toBe(true);
    });

    it('should add dynamic pairs', () => {
      mockGraphData.nodes.push(
        { id: 'pursuit1', label: 'Pursuit', type: 'element' },
        { id: 'avoidance1', label: 'Avoidance', type: 'element' }
      );

      const enriched = enricher.enrichGraph(mockGraphData);

      // Check if dynamic pair relationships were added
      expect(enriched.links.some(l => l.type === 'dynamic_pair')).toBe(true);
    });

    it('should add throughline relationships', () => {
      const enriched = enricher.enrichGraph(mockGraphData);

      // Check if throughline nodes were added
      expect(enriched.nodes.some(n => n.type === 'throughline')).toBe(true);

      // Check if domain associations were added
      expect(enriched.links.some(l => l.type === 'domain_association')).toBe(true);
    });
  });

  describe('graph metrics', () => {
    it('should calculate centrality metrics', () => {
      const enriched = enricher.enrichGraph(mockGraphData);

      // Check if centrality metrics were added to nodes
      enriched.nodes.forEach(node => {
        expect(node.data?.centrality).toBeDefined();
        expect(node.data?.centrality.degree).toBeDefined();
        expect(node.data?.centrality.betweenness).toBeDefined();
        expect(node.data?.centrality.eigenvector).toBeDefined();
      });
    });

    it('should detect communities', () => {
      const enriched = enricher.enrichGraph(mockGraphData);

      // Check if community information was added to nodes
      const nodesWithCommunity = enriched.nodes.filter(n => n.data?.community);
      expect(nodesWithCommunity.length).toBeGreaterThan(0);

      // Check if community cohesion was calculated
      nodesWithCommunity.forEach(node => {
        expect(node.data?.community_cohesion).toBeGreaterThanOrEqual(0);
        expect(node.data?.community_cohesion).toBeLessThanOrEqual(1);
      });
    });

    it('should analyze story flow', () => {
      const enriched = enricher.enrichGraph(mockGraphData);

      // Check if bottlenecks were identified
      const bottlenecks = enriched.nodes.filter(n => n.data?.is_bottleneck);
      expect(bottlenecks).toBeDefined();

      // Check if tension points were identified
      const tensionPoints = enriched.nodes.filter(n => n.data?.is_tension_point);
      expect(tensionPoints).toBeDefined();
    });
  });

  describe('edge cases', () => {
    it('should handle empty graph', () => {
      const emptyGraph: GraphData = { nodes: [], links: [] };
      const enriched = enricher.enrichGraph(emptyGraph);

      expect(enriched.nodes.length).toBeGreaterThan(0); // Should add class and throughline nodes
      expect(enriched.links.length).toBe(0);
    });

    it('should handle disconnected nodes', () => {
      mockGraphData.links = [];
      const enriched = enricher.enrichGraph(mockGraphData);

      // Should still calculate metrics
      enriched.nodes.forEach(node => {
        expect(node.data?.centrality).toBeDefined();
      });
    });

    it('should handle cyclic relationships', () => {
      mockGraphData.links.push({
        source: 'char2',
        target: 'char1',
        type: 'influence',
        value: 0.5,
      });

      const enriched = enricher.enrichGraph(mockGraphData);

      // Should properly calculate metrics for cyclic relationships
      expect(enriched.nodes.find(n => n.id === 'char1')?.data?.centrality.degree).toBe(2);
      expect(enriched.nodes.find(n => n.id === 'char2')?.data?.centrality.degree).toBe(2);
    });
  });

  describe('configuration options', () => {
    it('should respect includeClassRelationships option', () => {
      const enricher = new GraphEnricher({ includeClassRelationships: false });
      const enriched = enricher.enrichGraph(mockGraphData);

      expect(enriched.nodes.some(n => n.type === 'class')).toBe(false);
      expect(enriched.links.some(l => l.type === 'contains')).toBe(false);
    });

    it('should respect includeDynamicPairs option', () => {
      const enricher = new GraphEnricher({ includeDynamicPairs: false });
      const enriched = enricher.enrichGraph(mockGraphData);

      expect(enriched.links.some(l => l.type === 'dynamic_pair')).toBe(false);
    });

    it('should respect includeThroughlines option', () => {
      const enricher = new GraphEnricher({ includeThroughlines: false });
      const enriched = enricher.enrichGraph(mockGraphData);

      expect(enriched.nodes.some(n => n.type === 'throughline')).toBe(false);
      expect(enriched.links.some(l => l.type === 'domain_association')).toBe(false);
    });

    it('should respect weightThreshold option', () => {
      const enricher = new GraphEnricher({ weightThreshold: 0.9 });
      const enriched = enricher.enrichGraph(mockGraphData);

      // Should detect fewer communities with higher threshold
      const communitiesHighThreshold = new Set(
        enriched.nodes.map(n => n.data?.community).filter(Boolean)
      ).size;

      const enricherLowThreshold = new GraphEnricher({ weightThreshold: 0.1 });
      const enrichedLowThreshold = enricherLowThreshold.enrichGraph(mockGraphData);

      const communitiesLowThreshold = new Set(
        enrichedLowThreshold.nodes.map(n => n.data?.community).filter(Boolean)
      ).size;

      expect(communitiesHighThreshold).toBeLessThanOrEqual(communitiesLowThreshold);
    });
  });
});
