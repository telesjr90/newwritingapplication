import { EventEmitter } from 'events';
import type { GraphData } from 'src/types/analysis';
import { dramaticaSchema } from '../schema/DramaticaSchema';

export interface EnrichmentConfig {
  includeClassRelationships: boolean;
  includeDynamicPairs: boolean;
  includeThroughlines: boolean;
  weightThreshold: number;
}

export interface EnrichmentMetrics {
  centrality: {
    degree: Record<string, number>;
    betweenness: Record<string, number>;
    eigenvector: Record<string, number>;
  };
  communities: Array<{
    id: string;
    nodes: string[];
    cohesion: number;
  }>;
  flow: {
    paths: string[][];
    bottlenecks: string[];
    tension_points: string[];
  };
}

class GraphEnricher extends EventEmitter {
  private classRelationships: Map<string, string[]>;
  private dynamicPairs: Array<[string, string]>;
  private config: EnrichmentConfig;

  constructor(config: Partial<EnrichmentConfig> = {}) {
    super();
    this.config = {
      includeClassRelationships: config.includeClassRelationships ?? true,
      includeDynamicPairs: config.includeDynamicPairs ?? true,
      includeThroughlines: config.includeThroughlines ?? true,
      weightThreshold: config.weightThreshold ?? 0.3,
    };

    this.classRelationships = this.initClassRelationships();
    this.dynamicPairs = this.initDynamicPairs();
  }

  private initClassRelationships(): Map<string, string[]> {
    const relationships = new Map<string, string[]>();

    // Initialize from Dramatica schema
    for (const [className, classData] of dramaticaSchema['classes']) {
      relationships.set(
        className,
        classData.elements.map(e => e.name)
      );
    }

    // Add additional class relationships
    relationships.set('Universe', ['Past', 'Present', 'Progress', 'Future']);
    relationships.set('Physics', ['Understanding', 'Doing', 'Learning', 'Obtaining']);
    relationships.set('Psychology', ['Free', 'Bound', 'Control', 'Uncontrolled']);
    relationships.set('Mind', ['Memory', 'Contemplation', 'Knowledge', 'Thought']);

    return relationships;
  }

  private initDynamicPairs(): Array<[string, string]> {
    return [
      ['Pursuit', 'Avoidance'],
      ['Consider', 'Reconsider'],
      ['Proaction', 'Reaction'],
      ['Support', 'Oppose'],
      ['Faith', 'Disbelief'],
      ['Control', 'Uncontrolled'],
      ['Order', 'Chaos'],
      ['Logic', 'Feeling'],
      ['Knowledge', 'Thought'],
      ['Past', 'Future'],
    ];
  }

  enrichGraph(graphData: GraphData): GraphData {
    let enrichedGraph = this.cloneGraphData(graphData);

    // Add class-based relationships
    if (this.config.includeClassRelationships) {
      enrichedGraph = this.addClassRelationships(enrichedGraph);
    }

    // Add dynamic pairs
    if (this.config.includeDynamicPairs) {
      enrichedGraph = this.addDynamicPairs(enrichedGraph);
    }

    // Add throughline relationships
    if (this.config.includeThroughlines) {
      enrichedGraph = this.addThroughlineRelationships(enrichedGraph);
    }

    // Calculate and add metrics
    const metrics = this.calculateGraphMetrics(enrichedGraph);
    this.applyMetricsToGraph(enrichedGraph, metrics);

    return enrichedGraph;
  }

  private cloneGraphData(graphData: GraphData): GraphData {
    return {
      nodes: [...graphData.nodes],
      links: [...graphData.links],
    };
  }

  private addClassRelationships(graphData: GraphData): GraphData {
    for (const [className, elements] of this.classRelationships) {
      // Add class node if it doesn't exist
      if (!graphData.nodes.some(n => n.id === className)) {
        graphData.nodes.push({
          id: className,
          label: className,
          type: 'class',
        });
      }

      // Add relationships between class and elements
      elements.forEach(element => {
        const elementNode = graphData.nodes.find(n => n.label === element);
        if (elementNode) {
          graphData.links.push({
            source: className,
            target: elementNode.id,
            type: 'contains',
            value: 1.0,
          });
        }
      });
    }

    return graphData;
  }

  private addDynamicPairs(graphData: GraphData): GraphData {
    this.dynamicPairs.forEach(([first, second]) => {
      const firstNode = graphData.nodes.find(n => n.label === first);
      const secondNode = graphData.nodes.find(n => n.label === second);

      if (firstNode && secondNode) {
        graphData.links.push({
          source: firstNode.id,
          target: secondNode.id,
          type: 'dynamic_pair',
          value: 0.8,
        });
      }
    });

    return graphData;
  }

  private addThroughlineRelationships(graphData: GraphData): GraphData {
    const throughlines = [
      'overall_story',
      'main_character',
      'impact_character',
      'relationship_story',
    ];
    const domains = ['Universe', 'Physics', 'Psychology', 'Mind'];

    // Add throughline nodes
    throughlines.forEach((throughline, index) => {
      const domain = domains[index];

      // Add throughline node
      graphData.nodes.push({
        id: `throughline_${throughline}`,
        label: throughline,
        type: 'throughline',
      });

      // Connect to domain
      const domainNode = graphData.nodes.find(n => n.label === domain);
      if (domainNode) {
        graphData.links.push({
          source: `throughline_${throughline}`,
          target: domainNode.id,
          type: 'domain_association',
          value: 1.0,
        });
      }
    });

    return graphData;
  }

  private calculateGraphMetrics(graphData: GraphData): EnrichmentMetrics {
    // Create adjacency matrix
    const nodes = graphData.nodes.map(n => n.id);
    const matrix = this.createAdjacencyMatrix(graphData, nodes);

    // Calculate centrality metrics
    const centrality = {
      degree: this.calculateDegreeCentrality(matrix, nodes),
      betweenness: this.calculateBetweennessCentrality(matrix, nodes),
      eigenvector: this.calculateEigenvectorCentrality(matrix, nodes),
    };

    // Detect communities
    const communities = this.detectCommunities(matrix, nodes);

    // Analyze story flow
    const flow = this.analyzeStoryFlow(graphData);

    return {
      centrality,
      communities,
      flow,
    };
  }

  private createAdjacencyMatrix(graphData: GraphData, nodes: string[]): number[][] {
    const size = nodes.length;
    const matrix = Array(size)
      .fill(0)
      .map(() => Array(size).fill(0));

    graphData.links.forEach(link => {
      const sourceIndex = nodes.indexOf(link.source as string);
      const targetIndex = nodes.indexOf(link.target as string);
      if (sourceIndex >= 0 && targetIndex >= 0) {
        matrix[sourceIndex][targetIndex] = link.value;
        matrix[targetIndex][sourceIndex] = link.value; // Assuming undirected graph
      }
    });

    return matrix;
  }

  private calculateDegreeCentrality(matrix: number[][], nodes: string[]): Record<string, number> {
    const centrality: Record<string, number> = {};

    matrix.forEach((row, index) => {
      centrality[nodes[index]] = row.reduce((sum, val) => sum + (val > 0 ? 1 : 0), 0);
    });

    return centrality;
  }

  private calculateBetweennessCentrality(
    matrix: number[][],
    nodes: string[]
  ): Record<string, number> {
    const centrality: Record<string, number> = {};
    const n = nodes.length;

    nodes.forEach((node, k) => {
      let betweenness = 0;

      // For each pair of nodes
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (i !== k && j !== k) {
            // Calculate shortest paths
            const paths = this.findShortestPaths(matrix, i, j);
            const pathsThroughK = paths.filter(path => path.includes(k));

            if (paths.length > 0) {
              betweenness += pathsThroughK.length / paths.length;
            }
          }
        }
      }

      centrality[node] = betweenness;
    });

    return centrality;
  }

  private calculateEigenvectorCentrality(
    matrix: number[][],
    nodes: string[]
  ): Record<string, number> {
    const centrality: Record<string, number> = {};
    const maxIterations = 100;
    const tolerance = 1e-6;

    // Initialize eigenvector
    const eigenvector = Array(nodes.length).fill(1 / nodes.length);
    let prevEigenvector = Array(nodes.length).fill(0);

    // Power iteration method
    for (let iter = 0; iter < maxIterations; iter++) {
      // Matrix multiplication
      const newEigenvector = matrix.map(row =>
        row.reduce((sum, val, i) => sum + val * eigenvector[i], 0)
      );

      // Normalize
      const norm = Math.sqrt(newEigenvector.reduce((sum, val) => sum + val * val, 0));
      newEigenvector.forEach((val, i) => (eigenvector[i] = val / norm));

      // Check convergence
      const diff = eigenvector.reduce((sum, val, i) => sum + Math.abs(val - prevEigenvector[i]), 0);
      if (diff < tolerance) break;

      prevEigenvector = [...eigenvector];
    }

    // Assign centrality values
    nodes.forEach((node, i) => {
      centrality[node] = eigenvector[i];
    });

    return centrality;
  }

  private detectCommunities(matrix: number[][], nodes: string[]): EnrichmentMetrics['communities'] {
    // Implement Louvain method for community detection
    const communities: EnrichmentMetrics['communities'] = [];
    const visited = new Set<string>();

    nodes.forEach((node, i) => {
      if (!visited.has(node)) {
        const community = {
          id: `community_${communities.length + 1}`,
          nodes: [node],
          cohesion: 0,
        };

        // Find connected nodes with strong relationships
        matrix[i].forEach((weight, j) => {
          if (weight > this.config.weightThreshold && !visited.has(nodes[j])) {
            community.nodes.push(nodes[j]);
            visited.add(nodes[j]);
          }
        });

        // Calculate community cohesion
        community.cohesion = this.calculateCommunityCohesion(community.nodes, matrix, nodes);
        communities.push(community);
        visited.add(node);
      }
    });

    return communities;
  }

  private calculateCommunityCohesion(
    communityNodes: string[],
    matrix: number[][],
    nodes: string[]
  ): number {
    let internalEdges = 0;
    let possibleEdges = 0;

    communityNodes.forEach((node1, i) => {
      const index1 = nodes.indexOf(node1);
      communityNodes.forEach((node2, j) => {
        if (i < j) {
          const index2 = nodes.indexOf(node2);
          if (matrix[index1][index2] > 0) {
            internalEdges++;
          }
          possibleEdges++;
        }
      });
    });

    return possibleEdges > 0 ? internalEdges / possibleEdges : 0;
  }

  private analyzeStoryFlow(graphData: GraphData): EnrichmentMetrics['flow'] {
    const paths: string[][] = [];
    const bottlenecks: string[] = [];
    const tension_points: string[] = [];

    // Find story paths (sequences of connected nodes)
    const startNodes = graphData.nodes.filter(n => n.type === 'setup');
    const endNodes = graphData.nodes.filter(n => n.type === 'resolution');

    startNodes.forEach(start => {
      endNodes.forEach(end => {
        const path = this.findPath(start.id, end.id, graphData);
        if (path) paths.push(path);
      });
    });

    // Identify bottlenecks (nodes that appear in many paths)
    const nodeCounts = new Map<string, number>();
    paths.forEach(path => {
      path.forEach(node => {
        nodeCounts.set(node, (nodeCounts.get(node) || 0) + 1);
      });
    });

    nodeCounts.forEach((count, node) => {
      if (count > paths.length / 2) {
        bottlenecks.push(node);
      }
    });

    // Identify tension points (nodes with high conflict relationships)
    graphData.nodes.forEach(node => {
      const conflictLinks = graphData.links.filter(
        link =>
          (link.source === node.id || link.target === node.id) &&
          link.type === 'conflict' &&
          link.value > 0.7
      );

      if (conflictLinks.length >= 2) {
        tension_points.push(node.id);
      }
    });

    return {
      paths,
      bottlenecks,
      tension_points,
    };
  }

  private findPath(start: string, end: string, graphData: GraphData): string[] | null {
    const visited = new Set<string>();
    const path: string[] = [];

    const dfs = (current: string): boolean => {
      visited.add(current);
      path.push(current);

      if (current === end) return true;

      const neighbors = graphData.links
        .filter(link => link.source === current || link.target === current)
        .map(link => (link.source === current ? link.target : link.source) as string);

      for (const neighbor of neighbors) {
        if (!visited.has(neighbor) && dfs(neighbor)) {
          return true;
        }
      }

      path.pop();
      return false;
    };

    return dfs(start) ? path : null;
  }

  private findShortestPaths(matrix: number[][], start: number, end: number): number[][] {
    const paths: number[][] = [];
    const visited = new Set<number>();

    const dfs = (current: number, path: number[]) => {
      if (current === end) {
        paths.push([...path]);
        return;
      }

      visited.add(current);
      matrix[current].forEach((weight, next) => {
        if (weight > 0 && !visited.has(next)) {
          dfs(next, [...path, next]);
        }
      });
      visited.delete(current);
    };

    dfs(start, [start]);
    return paths;
  }

  private applyMetricsToGraph(graphData: GraphData, metrics: EnrichmentMetrics): void {
    // Apply centrality metrics to nodes
    graphData.nodes.forEach(node => {
      node.data = {
        ...node.data,
        centrality: {
          degree: metrics.centrality.degree[node.id],
          betweenness: metrics.centrality.betweenness[node.id],
          eigenvector: metrics.centrality.eigenvector[node.id],
        },
      };
    });

    // Add community information
    metrics.communities.forEach(community => {
      community.nodes.forEach(nodeId => {
        const node = graphData.nodes.find(n => n.id === nodeId);
        if (node) {
          node.data = {
            ...node.data,
            community: community.id,
            community_cohesion: community.cohesion,
          };
        }
      });
    });

    // Add flow information
    metrics.flow.bottlenecks.forEach(nodeId => {
      const node = graphData.nodes.find(n => n.id === nodeId);
      if (node) {
        node.data = {
          ...node.data,
          is_bottleneck: true,
        };
      }
    });

    metrics.flow.tension_points.forEach(nodeId => {
      const node = graphData.nodes.find(n => n.id === nodeId);
      if (node) {
        node.data = {
          ...node.data,
          is_tension_point: true,
        };
      }
    });
  }
}

export const graphEnricher = new GraphEnricher();
export default GraphEnricher;
